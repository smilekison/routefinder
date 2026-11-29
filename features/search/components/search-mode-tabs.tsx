"use client";
export function SearchModeTabs({ value, onChange }: { value: "one_way" | "round_trip"; onChange: (value: "one_way" | "round_trip") => void }) {
 return <div className="mode-tabs" role="group" aria-label="Trip type"><button type="button" aria-pressed={value === "one_way"} className={value === "one_way" ? "selected" : ""} onClick={() => onChange("one_way")}>One way</button><button type="button" aria-pressed={value === "round_trip"} className={value === "round_trip" ? "selected" : ""} onClick={() => onChange("round_trip")}>Round trip</button></div>;
}
