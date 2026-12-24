import Card from "@/components/ui/Card";

export type FoodRequestItem = {
  id: string;
  householdSize: number;
  mealsRequested: number;
  urgency: string;
  area: string;
  city: string;
  deliveryAddress: string;
  status: string;
  createdAt: string;
};

function readableDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function FoodAssistanceList({ requests, loadError = false }: { requests: FoodRequestItem[]; loadError?: boolean }) {
  return (
    <section aria-labelledby="food-request-list-title" className="mt-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm font-semibold text-brand-700">Request activity</p><h2 id="food-request-list-title" className="mt-1 text-2xl font-bold text-slate-950">Your food assistance requests</h2></div>
        <p className="text-sm text-slate-600">Latest 30 requests</p>
      </div>

      {loadError ? <Card role="status"><p className="font-semibold text-slate-900">Your requests couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Please refresh this page in a moment.</p></Card> : requests.length === 0 ? <Card><p className="font-semibold text-slate-900">No food assistance requests yet.</p><p className="mt-1 text-sm text-slate-600">After submitting the form, your request and its review status will appear here.</p></Card> : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((request) => <Card key={request.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-lg font-bold text-slate-950">{request.mealsRequested} meals requested</h3><p className="mt-1 text-sm text-slate-600">For {request.householdSize} {request.householdSize === 1 ? "person" : "people"}</p></div>
              <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{request.status.replaceAll("_", " ")}</span>
            </div>
            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-slate-800">Location</dt><dd className="mt-0.5 text-slate-600">{request.area}, {request.city}</dd></div>
              <div className="sm:col-span-2"><dt className="font-semibold text-slate-800">Delivery address</dt><dd className="mt-0.5 text-slate-600">{request.deliveryAddress}</dd></div>
              <div><dt className="font-semibold text-slate-800">Priority</dt><dd className="mt-0.5 capitalize text-slate-600">{request.urgency}</dd></div>
              <div className="sm:col-span-2"><dt className="font-semibold text-slate-800">Submitted</dt><dd className="mt-0.5 text-slate-600">{readableDate(request.createdAt)}</dd></div>
            </dl>
          </Card>)}
        </div>
      )}
    </section>
  );
}
