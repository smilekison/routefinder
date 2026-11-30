export type FareAlertCheck = {
  checkedAt: string;
  status: "TARGET_REACHED" | "ABOVE_TARGET" | "CURRENCY_MISMATCH" | "NO_FARES";
  lowestPrice?: number;
  lowestCurrency?: string;
  departureDate?: string;
  faresChecked: number;
};

export type FareAlertRule = {
  id: string;
  origin: string;
  destination: string;
  targetPrice: number;
  currency: string;
  createdAt: string;
  enabled: boolean;
  lastCheck?: FareAlertCheck;
};
