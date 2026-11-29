import type { ReactNode } from "react";
export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
 return <header className="page-heading"><div className="page-heading-copy">{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1 className="title">{title}</h1>{description && <p className="page-description">{description}</p>}</div>{action && <div className="page-heading-action">{action}</div>}</header>;
}
