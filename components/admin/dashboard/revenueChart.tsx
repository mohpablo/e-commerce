"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DailyRevenue } from "@/types/payment.type";
import { formatChartDate, formatPrice } from "@/lib/format";

const chartConfig = {
  revenue: {
    label: "Revenue (EGP)",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type RevenueChartProps = {
  data: DailyRevenue[];
};

export function RevenueChart({ data }: RevenueChartProps) {
  const chartData = data.map((item) => ({
    date: item.date,
    revenue: item.revenue / 100,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
        <CardDescription>Daily successful payment revenue (EGP)</CardDescription>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig} className="h-70 w-full">
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{ left: 8, right: 12 }}
          >
            <defs>
              <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-revenue)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={25}
              tickFormatter={formatChartDate}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={49}
              tickFormatter={(value) => Number(value).toLocaleString("en-EG")}
            />

            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value) => formatPrice(Number(value))}
                />
              }
            />

            <Area
              dataKey="revenue"
              type="monotone"
              stroke="var(--color-revenue)"
              fill="url(#revenue-fill)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
