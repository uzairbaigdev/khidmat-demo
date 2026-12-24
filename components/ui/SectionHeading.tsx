import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  description?: ReactNode;
  eyebrow?: string;
  action?: ReactNode;
  className?: string;
};

export default function SectionHeading({
  title,
  description,
  eyebrow,
  action,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-semibold text-brand-700">{eyebrow}</p>}
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h2>
        {description && <div className="mt-2 text-base leading-7 text-slate-600">{description}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
