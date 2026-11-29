import type { FareAlertRule } from "../types";
import { FARE_ALERTS_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";
type LegacyRule = Partial<FareAlertRule> & { target?: number; status?: string };
function isLegacyRule(value: unknown): value is LegacyRule {
 if (!value || typeof value !== "object") return false;
 const rule = value as LegacyRule;
 return typeof rule.origin === "string" && /^[A-Z]{3}$/i.test(rule.origin) &&
  typeof rule.destination === "string" && /^[A-Z]{3}$/i.test(rule.destination);
}
export function getAlertRules(): FareAlertRule[] {
 const stored = readStorage<unknown[]>(FARE_ALERTS_STORAGE_KEY,[]);
 return stored.filter(isLegacyRule).map(rule => ({
  id: rule.id ?? ("legacy-"+rule.origin!.toUpperCase()+"-"+rule.destination!.toUpperCase()+"-"+(rule.createdAt ?? "saved")),
  origin: rule.origin!.toUpperCase(), destination: rule.destination!.toUpperCase(),
  targetPrice: Number(rule.targetPrice ?? rule.target ?? 0),
  currency: typeof rule.currency === "string" && /^[A-Z]{3}$/.test(rule.currency) ? rule.currency : "EUR",
  createdAt: rule.createdAt ?? new Date().toISOString(), enabled: rule.enabled ?? true
 })).filter(rule => Number.isFinite(rule.targetPrice) && rule.targetPrice > 0);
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
