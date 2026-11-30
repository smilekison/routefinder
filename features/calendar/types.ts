export type FarePrice = { amount: number; currency: string; status?: string };
export type FareDate = {
 departure_date: string;
 return_date?: string;
 /** Legacy provider price field; retained as the one-way price for compatibility. */
 price?: FarePrice;
 one_way_price?: FarePrice;
 return_price?: FarePrice;
};
export type CheapestDatesRequest = { origin: string; destination: string; start: string; end: string; adults: number; checkedBags: number; stayDays?: number };
export type CheapestDatesResponse = { dates: FareDate[]; notice?: string; returnNotice?: string };
