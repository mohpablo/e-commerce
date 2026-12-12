export const PAYMOB_INTENTION_LIFETIME_SECONDS = 3600;
export const PAYMOB_INTENTION_TIMEOUT_MS = 15_000;

const RESERVATION_BUFFER_SECONDS = 600;

export function reservationDeadline(extraTimeMs = 0) {
  return new Date(
    Date.now() + (PAYMOB_INTENTION_LIFETIME_SECONDS + RESERVATION_BUFFER_SECONDS) * 1000 + extraTimeMs,
  );
}
