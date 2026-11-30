export function InlineAlert({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warning" | "error" | "success" }) {
 return <div className={`inline-alert alert-${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</div>;
}
