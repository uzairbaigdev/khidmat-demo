import Card from "@/components/ui/Card";

export type MedicalRequestItem = {
  id: string;
  supportType: string;
  summary: string;
  urgency: string;
  area: string;
  city: string;
  status: string;
  createdAt: string;
};

function readableDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function MedicalAssistanceList({ requests, loadError = false }: { requests: MedicalRequestItem[]; loadError?: boolean }) {
  return (
    <section aria-labelledby="medical-request-list-title" className="mt-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm font-semibold text-brand-700">Request activity</p><h2 id="medical-request-list-title" className="mt-1 text-2xl font-bold text-slate-950">Your medical assistance requests</h2></div>
        <p className="text-sm text-slate-600">Latest 30 requests</p>
      </div>
      {loadError ? <Card role="status"><p className="font-semibold text-slate-900">Your medical requests couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Please refresh this page in a moment.</p></Card> : requests.length === 0 ? <Card><p className="font-semibold text-slate-900">No medical assistance requests yet.</p><p className="mt-1 text-sm text-slate-600">Submitted requests and their statuses will appear here.</p></Card> : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((request) => <Card key={request.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><h3 className="text-lg font-bold capitalize text-slate-950">{request.supportType.replaceAll("_", " ")}</h3><p className="mt-1 text-sm capitalize text-slate-600">{request.urgency} priority</p></div>
              <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{request.status.replaceAll("_", " ")}</span>
            </div>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{request.summary}</p>
            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-slate-800">Location</dt><dd className="mt-0.5 text-slate-600">{request.area}, {request.city}</dd></div>
              <div><dt className="font-semibold text-slate-800">Submitted</dt><dd className="mt-0.5 text-slate-600">{readableDate(request.createdAt)}</dd></div>
            </dl>
          </Card>)}
        </div>
      )}
    </section>
  );
}
