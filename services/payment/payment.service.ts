"use server";

import { requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
import type { AdminTableQuery } from "@/types/adminTable.type";

import { paymentRepository } from "@/repositories/payment.repository";
import {
  CreateIntentionRequest,
  CreateIntentionResponse,
  hmacKeys,
  PaymentDashboardStats,
  PaymobTransactionObject,
} from "@/types/payment.type";
import crypto from "crypto";

const BASE_URL = process.env.PAYMOB_BASE_URL;
const KEY = process.env.PAYMOB_SECRET_KEY;
const INTEGRATION_ID = Number(process.env.PAYMOB_INTEGRATION_ID!);
const HMAC_SECRET = process.env.PAYMOB_HMAC_SECRET!;

export async function CreateIntention(
  createIntentionRequest: Omit<CreateIntentionRequest, "payment_methods">,
): Promise<CreateIntentionResponse> {
  const response = await fetch(`${BASE_URL}/v1/intention/`, {
    method: "POST",
    headers: {
      Authorization: `"token"  ${KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...createIntentionRequest,
      payment_methods: [INTEGRATION_ID],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Paymob API Error:", errorText);
    throw new Error(`Paymob error: ${errorText}`);
  }

  return response.json();
}

export async function verifyPaymobHmac(
  transaction: PaymobTransactionObject,
  receivedHmac: string,
): Promise<boolean> {
  let concatenatedString = "";

  for (const key of hmacKeys) {
    const value = key.split(".").reduce<unknown>((obj, part) => {
      if (obj === null || obj === undefined || typeof obj !== "object") {
        return undefined;
      }

      return (obj as Record<string, unknown>)[part];
    }, transaction);

    concatenatedString +=
      value !== undefined && value !== null ? String(value) : "";
  }

  const calculatedHmac = crypto
    .createHmac("sha512", HMAC_SECRET)
    .update(concatenatedString)
    .digest("hex");

  const calculatedBuffer = Buffer.from(calculatedHmac, "hex");
  const receivedBuffer = Buffer.from(receivedHmac, "hex");

  if (
    receivedHmac.length !== 128 ||
    calculatedBuffer.length !== receivedBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedBuffer, receivedBuffer);
}

export async function getPaymentDashboardStats(
  startDate: Date,
  endDate: Date,
): Promise<PaymentDashboardStats> {
  if (startDate >= endDate) {
    throw new Error("Invalid date range");
  }

  const duration = endDate.getTime() - startDate.getTime();
  const previousStart = new Date(startDate.getTime() - duration);

  const [current, previous, failedPayments, dailyRevenue] = await Promise.all([
    paymentRepository.getRevenue(startDate, endDate),
    paymentRepository.getRevenue(previousStart, startDate),
    paymentRepository.countFailedPayments(startDate, endDate),
    paymentRepository.getRevenueByDay(startDate, endDate),
  ]);

  const currentRevenue = current ?? 0;
  const previousRevenue = previous ?? 0;

  const percentageChange =
    previousRevenue === 0
      ? currentRevenue === 0
        ? 0
        : null
      : Number(
          (
            ((currentRevenue - previousRevenue) / previousRevenue) *
            100
          ).toFixed(2),
        );

  const revenueMap = new Map(
    dailyRevenue.map((item) => [item.date, item.revenue]),
  );

  const chartData = [];

  const date = new Date(startDate);
  date.setUTCHours(0, 0, 0, 0);

  while (date < endDate) {
    const day = date.toISOString().split("T")[0];

    chartData.push({
      date: day,
      revenue: revenueMap.get(day) ?? 0,
    });

    date.setUTCDate(date.getUTCDate() + 1);
  }

  return {
    revenue: {
      current: currentRevenue,
      previous: previousRevenue,
      percentageChange,
    },
    failedPayments,
    dailyRevenue: chartData,
  };
}

export async function getAdminPayments(query: AdminTableQuery) {
  await requireAdminPage();
  const { items, total } = await paymentRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  return adminTableResult(items, total);
}
