import type { FareAlertRule } from "../types";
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
function normaliseRule(rule: LegacyRule, index: number): FareAlertRule | null {
 const targetPrice = Number(rule.targetPrice ?? rule.target ?? 0);
 if (!Number.isFinite(targetPrice) || targetPrice <= 0 || targetPrice > 1_000_000) return null;
 const createdAt = typeof rule.createdAt === "string" && Number.isFinite(Date.parse(rule.createdAt)) ? new Date(rule.createdAt).toISOString() : new Date(0).toISOString();
 const id = typeof rule.id === "string" && rule.id.trim() ? rule.id.slice(0, 120) : `legacy-${rule.origin!.toUpperCase()}-${rule.destination!.toUpperCase()}-${index}`;
 const currency = typeof rule.currency === "string" && ["EUR","GBP","USD"].includes(rule.currency) ? rule.currency : "EUR";
 return { id, origin: rule.origin!.toUpperCase(), destination: rule.destination!.toUpperCase(), targetPrice, currency, createdAt, enabled: typeof rule.enabled === "boolean" ? rule.enabled : true };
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
