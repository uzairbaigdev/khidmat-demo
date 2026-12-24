import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
};

export default function Card({
  className = "",
  interactive = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${interactive ? "transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md" : ""} ${className}`}
      {...props}
    />
  );
}
