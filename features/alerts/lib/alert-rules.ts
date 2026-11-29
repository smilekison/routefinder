import type { FareAlertRule } from "../types";
import { FARE_ALERTS_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";
type LegacyRule = Partial<FareAlertRule> & { target?: number; status?: string };
export function getAlertRules(): FareAlertRule[] {
 const stored = readStorage<LegacyRule[]>(FARE_ALERTS_STORAGE_KEY, []);
 return stored.filter(rule => rule.origin && rule.destination).map(rule => ({ id: rule.id ?? ("legacy-" + rule.origin!.toUpperCase() + "-" + rule.destination!.toUpperCase() + "-" + (rule.createdAt ?? "saved")), origin: rule.origin!, destination: rule.destination!, targetPrice: Number(rule.targetPrice ?? rule.target ?? 0), currency: rule.currency ?? "EUR", createdAt: rule.createdAt ?? new Date().toISOString(), enabled: rule.enabled ?? true }));
}
export function saveAlertRule(rule: FareAlertRule): FareAlertRule[] { const next = [rule, ...getAlertRules().filter(item => item.id !== rule.id)].slice(0, 50); writeStorage(FARE_ALERTS_STORAGE_KEY, next); return next; }
export function deleteAlertRule(id: string): FareAlertRule[] { const next = getAlertRules().filter(item => item.id !== id); writeStorage(FARE_ALERTS_STORAGE_KEY, next); return next; }
