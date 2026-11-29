export type ConnectionAssessmentStatus = "invalid" | "airport_change" | "too_short" | "comfortable" | "long_layover";
export type ConnectionAssessmentInput = { arrivalAirport: string; departureAirport: string; arrivalTime: string; departureTime: string; minimumBufferHours: number };
export type ConnectionAssessment = { status: ConnectionAssessmentStatus; layoverMinutes: number | null; bufferMinutes: number | null; title: string; explanation: string; warnings: string[] };
