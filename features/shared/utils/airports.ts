export function normaliseAirportCode(value: string): string { return value.trim().toUpperCase(); }
export function isAirportCode(value: string): boolean { return /^[A-Z]{3}$/.test(normaliseAirportCode(value)); }
export function parseAirportCodes(value: string): string[] {
 return [...new Set(value.split(/[;,\s]+/).map(normaliseAirportCode).filter(isAirportCode))];
}
