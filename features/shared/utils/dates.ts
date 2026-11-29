export function toLocalDateInput(date = new Date()): string {
 const year = date.getFullYear(), month = String(date.getMonth() + 1).padStart(2, "0"), day = String(date.getDate()).padStart(2, "0");
 return year + "-" + month + "-" + day;
}
export function addDays(date: string, days: number): string {
 const value = new Date(date + "T12:00:00Z"); value.setUTCDate(value.getUTCDate() + days); return value.toISOString().slice(0, 10);
}
export function isValidDateInput(value: string): boolean {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
 const parsed = new Date(value + "T00:00:00Z");
 return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
