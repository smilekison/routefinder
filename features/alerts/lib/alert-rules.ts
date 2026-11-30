import type { FareAlertRule, FareAlertCheck } from "../types";
import { FARE_ALERTS_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";

type LegacyRule = Partial<FareAlertRule> & { target?: number; status?: string };
function isLegacyRule(value: unknown): value is LegacyRule {
 if (!value || typeof value !== "object") return false;
 const rule = value as LegacyRule;
 return typeof rule.origin === "string" && /^[A-Z]{3}$/i.test(rule.origin) &&
  typeof rule.destination === "string" && /^[A-Z]{3}$/i.test(rule.destination) &&
  rule.origin.toUpperCase() !== rule.destination.toUpperCase();
}
function normaliseLastCheck(value: unknown): FareAlertCheck | undefined {
 if (!value || typeof value !== "object") return undefined;
 const check = value as Partial<FareAlertCheck>;
 const statuses = ["TARGET_REACHED", "ABOVE_TARGET", "CURRENCY_MISMATCH", "NO_FARES"];
 if (typeof check.checkedAt !== "string" || !Number.isFinite(Date.parse(check.checkedAt)) ||
     !statuses.includes(String(check.status)) ||
     !Number.isInteger(check.faresChecked) || (check.faresChecked ?? -1) < 0) return undefined;
 const priceValid = typeof check.lowestPrice === "number" && Number.isFinite(check.lowestPrice) && check.lowestPrice > 0;
 const currencyValid = typeof check.lowestCurrency === "string" && /^[A-Z]{3}$/.test(check.lowestCurrency);
 const dateValid = typeof check.departureDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(check.departureDate);
 return {
  checkedAt: new Date(check.checkedAt).toISOString(),
  status: check.status as FareAlertCheck["status"],
  faresChecked: check.faresChecked!,
  ...(priceValid ? { lowestPrice: check.lowestPrice } : {}),
  ...(currencyValid ? { lowestCurrency: check.lowestCurrency } : {}),
  ...(dateValid ? { departureDate: check.departureDate } : {})
 };
}
function normaliseRule(rule: LegacyRule, index: number): FareAlertRule | null {
 const targetPrice = Number(rule.targetPrice ?? rule.target ?? 0);
 if (!Number.isFinite(targetPrice) || targetPrice <= 0 || targetPrice > 1_000_000) return null;
 const createdAt = typeof rule.createdAt === "string" && Number.isFinite(Date.parse(rule.createdAt)) ? new Date(rule.createdAt).toISOString() : new Date(0).toISOString();
 const id = typeof rule.id === "string" && rule.id.trim() ? rule.id.slice(0, 120) : `legacy-${rule.origin!.toUpperCase()}-${rule.destination!.toUpperCase()}-${index}`;
 const currency = typeof rule.currency === "string" && ["EUR","GBP","USD"].includes(rule.currency) ? rule.currency : "EUR";
 const lastCheck = normaliseLastCheck(rule.lastCheck);
 return { id, origin: rule.origin!.toUpperCase(), destination: rule.destination!.toUpperCase(), targetPrice, currency, createdAt, enabled: typeof rule.enabled === "boolean" ? rule.enabled : true, ...(lastCheck ? { lastCheck } : {}) };
}
export function normaliseAlertRules(value: unknown): FareAlertRule[] {
 if (!Array.isArray(value)) return [];
 return value.filter(isLegacyRule).map(normaliseRule).filter((rule): rule is FareAlertRule => rule !== null).slice(0,50);
}
export function getAlertRules(): FareAlertRule[] {
 return normaliseAlertRules(readStorage<unknown[]>(FARE_ALERTS_STORAGE_KEY,[]));
}
export function saveAlertRule(rule: FareAlertRule): FareAlertRule[] {
 const next = [rule,...getAlertRules().filter(item => item.id !== rule.id)].slice(0,50);
 writeStorage(FARE_ALERTS_STORAGE_KEY,next);
 return next;
}
export function deleteAlertRule(id: string): FareAlertRule[] {
 const next = getAlertRules().filter(item => item.id !== id);
 writeStorage(FARE_ALERTS_STORAGE_KEY,next);
 return next;
}
