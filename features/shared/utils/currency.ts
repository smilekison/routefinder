const symbols: Record<string,string> = { EUR: "€", GBP: "£", USD: "$", NPR: "रु" };
export function formatMoney(amount: number, currency = "EUR", locale = "en-GB"): string {
 try { return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount); }
 catch { return (symbols[currency] ?? currency + " ") + Math.round(amount).toLocaleString(locale); }
}
