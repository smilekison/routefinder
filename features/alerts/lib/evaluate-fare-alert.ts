import type { FareDate } from "@/features/calendar/types";
import { isValidDateInput } from "@/features/shared/utils/dates";
import type { FareAlertCheck } from "../types";

export function evaluateFareAlert(
  dates: FareDate[],
  targetPrice: number,
  targetCurrency: string,
  checkedAt = new Date().toISOString()
): FareAlertCheck {
  const fares = dates.flatMap(date => {
    if (!isValidDateInput(date.departure_date)) return [];
    const price = date.one_way_price ?? date.price;
    if (!price || !Number.isFinite(price.amount) || price.amount <= 0 ||
        typeof price.currency !== "string" || !/^[A-Z]{3}$/.test(price.currency)) return [];
    return [{ amount: price.amount, currency: price.currency, departureDate: date.departure_date }];
  });
  const matchingCurrency = fares.filter(fare => fare.currency === targetCurrency.toUpperCase());
  const pool = matchingCurrency.length ? matchingCurrency : fares;
  const lowest = pool.sort((a, b) => a.amount - b.amount)[0];
  if (!lowest) return { checkedAt, status: "NO_FARES", faresChecked: 0 };
  if (!matchingCurrency.length) {
    return { checkedAt, status: "CURRENCY_MISMATCH", lowestPrice: lowest.amount, lowestCurrency: lowest.currency, departureDate: lowest.departureDate, faresChecked: fares.length };
  }
  return {
    checkedAt,
    status: lowest.amount <= targetPrice ? "TARGET_REACHED" : "ABOVE_TARGET",
    lowestPrice: lowest.amount,
    lowestCurrency: lowest.currency,
    departureDate: lowest.departureDate,
    faresChecked: matchingCurrency.length
  };
}
