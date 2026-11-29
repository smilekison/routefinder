import type { FareAlertRule } from "../types";
import { FARE_ALERTS_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";
export function getAlertRules(): FareAlertRule[] { return readStorage< FareAlertRule[] >(FARE_ALERTS_STORAGE_KEY, []); }
export function saveAlertRule(rule: FareAlertRule): FareAlertRule[] { const next = [rule, ...getAlertRules().filter(item => item.id !== rule.id)].slice(0, 50); writeStorage(FARE_ALERTS_STORAGE_KEY, next); return next; }
export function deleteAlertRule(id: string): FareAlertRule[] { const next = getAlertRules().filter(item => item.id !== id); writeStorage(FARE_ALERTS_STORAGE_KEY, next); return next; }
