export function MetricCard({ label, value, detail, accent = "default" }: { label: string; value: string; detail?: string; accent?: "default" | "blue" | "green" | "amber" }) {
 return <article className={`metric-card metric-${accent}`}><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</article>;
}
