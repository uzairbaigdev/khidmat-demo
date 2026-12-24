
export type DonationStatusEvent = { status: string; changedAt: string };

const labels: Record<string, string> = {
  available: "Listed",
  claimed: "Volunteer assigned",
  picked_up: "Collected",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function DonationStatusTimeline({ statusHistory, status, updatedAt }: { statusHistory: DonationStatusEvent[]; status: string; updatedAt: string }) {
  const events = statusHistory.length ? statusHistory : [{ status, changedAt: updatedAt }];
  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <h4 className="text-sm font-semibold text-slate-900">Collection and delivery progress</h4>
      <ol className="mt-3 space-y-2" aria-label="Donation status history">
        {events.map((event, index) => (
          <li key={`${event.status}-${event.changedAt}-${index}`} className="flex items-start gap-3 text-sm">
            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${index === events.length - 1 ? "bg-brand-700" : "bg-emerald-500"}`} aria-hidden="true" />
            <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-3 gap-y-0.5">
              <span className="font-medium text-slate-800">{labels[event.status] ?? event.status.replaceAll("_", " ")}</span>
              <time className="text-slate-500" dateTime={event.changedAt}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(event.changedAt))}</time>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}


