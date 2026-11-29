export type FareDate = { departure_date: string; return_date?: string; price?: { amount: number; currency: string; status?: string } };
export type CheapestDatesRequest = { origin: string; destination: string; start: string; end: string; adults: number; checkedBags: number; stayDays?: number };
export type CheapestDatesResponse = { dates: FareDate[]; notice?: string };
