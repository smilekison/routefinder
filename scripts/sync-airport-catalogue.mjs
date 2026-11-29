import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const DATA_URL = "https://airportmiles.com/downloads/airports.json";
const OUTPUT = resolve(process.cwd(), "data/airports.json");

async function main() {
  const response = await fetch(DATA_URL, { signal: AbortSignal.timeout(90_000), headers: { "User-Agent": "RouteFinder-AirportCatalogueSync/1.0" } });
  if (!response.ok) throw new Error("Airport catalogue download failed: HTTP " + response.status);
  const payload = await response.json();
  if (!Array.isArray(payload.airports) || payload.airports.length < 1000) {
    throw new Error("Airport source returned an unexpected or incomplete catalogue.");
  }

  const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
  const unique = new Map();
  for (const source of payload.airports) {
    const code = String(source.iata ?? "").trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code) || source.scheduled_flights !== "yes") continue;
    const countryCode = String(source.country ?? "").trim().toUpperCase();
    const country = /^[A-Z]{2}$/.test(countryCode) ? countryNames.of(countryCode) ?? countryCode : countryCode;
    const airport = {
      code,
      name: String(source.name ?? "").trim(),
      city: String(source.served_city ?? source.municipality ?? "").trim(),
      country,
      ...(source.icao && /^[A-Z0-9]{4}$/.test(String(source.icao).toUpperCase()) ? { icao: String(source.icao).toUpperCase() } : {}),
      ...(source.latitude !== null && source.latitude !== undefined && Number.isFinite(Number(source.latitude)) ? { latitude: Number(source.latitude) } : {}),
      ...(source.longitude !== null && source.longitude !== undefined && Number.isFinite(Number(source.longitude)) ? { longitude: Number(source.longitude) } : {}),
      ...(source.size === "large" || source.size === "medium" || source.size === "small" ? { size: source.size } : {}),
      scheduledFlights: true
    };
    if (!airport.name || !airport.city || !airport.country) continue;
    unique.set(code, airport);
  }

  if (unique.size < 1000) throw new Error("Airport catalogue validation failed: only " + unique.size + " scheduled IATA airports were accepted.");

  const previous = await readFile(OUTPUT, "utf8").catch(() => "");
  const previousData = previous ? JSON.parse(previous) : null;
  const airports = [...unique.values()].sort((a, b) => a.city.localeCompare(b.city) || a.code.localeCompare(b.code));
  const next = JSON.stringify({
    generated: new Date().toISOString().slice(0, 10),
    license: "CC0-1.0",
    sources: ["AirportMiles airport dataset", "OurAirports (public domain)", "Wikidata (CC0)"],
    sourceUrl: DATA_URL,
    airportCount: airports.length,
    airports
  }, null, 2) + "\n";

  await mkdir(dirname(OUTPUT), { recursive: true });
  if (previousData?.airportCount === airports.length && previousData?.generated === new Date().toISOString().slice(0, 10) && previous === next) {
    console.log("Airport catalogue is already current (" + airports.length + " airports).");
    return;
  }
  await writeFile(OUTPUT, next, "utf8");
  console.log("Updated airport catalogue: " + airports.length + " scheduled-service IATA airports.");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
