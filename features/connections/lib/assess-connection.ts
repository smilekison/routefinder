import type { ConnectionAssessment, ConnectionAssessmentInput } from "../types";

export function assessConnection(input: ConnectionAssessmentInput): ConnectionAssessment {
  const arrivalAirport = input.arrivalAirport.trim().toUpperCase();
  const departureAirport = input.departureAirport.trim().toUpperCase();
  const arrival = Date.parse(input.arrivalTime);
  const departure = Date.parse(input.departureTime);
  const minimumBufferHours = input.minimumBufferHours;
  const invalid = (explanation: string): ConnectionAssessment => ({ status: "invalid", layoverMinutes: null, bufferMinutes: null, title: "Check the details", explanation, warnings: [] });

  if (!/^[A-Z]{3}$/.test(arrivalAirport) || !/^[A-Z]{3}$/.test(departureAirport)) return invalid("Enter valid three-letter IATA airport codes.");
  if (!Number.isFinite(arrival) || !Number.isFinite(departure)) return invalid("Enter valid arrival and departure date and time values.");
  if (!Number.isFinite(minimumBufferHours) || minimumBufferHours < 0 || minimumBufferHours > 24) return invalid("Choose a minimum connection buffer between 0 and 24 hours.");
  if (departure <= arrival) return invalid("The onward departure must be after the inbound arrival.");

  const layoverMinutes = Math.round((departure - arrival) / 60_000);
  const bufferMinutes = Math.round(minimumBufferHours * 60);
  if (arrivalAirport !== departureAirport) {
    return { status: "airport_change", layoverMinutes, bufferMinutes, title: "Airport change required", explanation: `Your inbound flight arrives at ${arrivalAirport}, but the onward flight departs from ${departureAirport}. This is a ground transfer, not an airside connection.`, warnings: ["Confirm entry permission for the transfer city.", "Allow time for baggage collection, immigration and ground transport.", "Check the transfer route and operating hours independently."] };
  }
  if (layoverMinutes < bufferMinutes) {
    return { status: "too_short", layoverMinutes, bufferMinutes, title: "Below your minimum buffer", explanation: `The connection is ${formatMinutes(layoverMinutes)}. Your selected minimum is ${formatMinutes(bufferMinutes)}. Delays, queues and baggage handling may make this impractical.`, warnings: ["Independent tickets are not protected if the inbound flight is delayed.", "Check whether baggage must be collected and checked in again."] };
  }
  if (layoverMinutes > 36 * 60) {
    return { status: "long_layover", layoverMinutes, bufferMinutes, title: "Long layover", explanation: `The wait is ${formatMinutes(layoverMinutes)}. Check overnight accommodation, airport opening hours and any entry requirements.`, warnings: ["An overnight stay may be required.", "Confirm whether you can remain airside or must enter the country."] };
  }
  return { status: "comfortable", layoverMinutes, bufferMinutes, title: "Within your selected window", explanation: `The same-airport connection is ${formatMinutes(layoverMinutes)}, meeting your selected minimum of ${formatMinutes(bufferMinutes)}.`, warnings: ["This is a time-window check, not a guarantee of a successful connection.", "Verify airline check-in cut-offs, terminal changes and transit rules."] };
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours}h ${remainder}m` : `${remainder}m`;
}
