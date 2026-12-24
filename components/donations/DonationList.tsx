import Image from "next/image";
import Card from "@/components/ui/Card";
import DonationStatusTimeline, { type DonationStatusEvent } from "@/components/donations/DonationStatusTimeline";

export type DonationListItem = {
  id: string;
  foodName: string;
  description: string;
  quantity: number;
  unit: string;
  imageUrl: string;
  area: string;
  city: string;
  pickupStartsAt: string;
  pickupEndsAt: string;
  status: string;
  statusHistory: DonationStatusEvent[];
  updatedAt: string;
};

export default function DonationList({ donations, loadError = false }: { donations: DonationListItem[]; loadError?: boolean }) {
  return (
    <section aria-labelledby="donation-list-title" className="mt-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-brand-700">Donation activity</p><h2 id="donation-list-title" className="mt-1 text-2xl font-bold text-slate-950">Your food listings</h2></div><p className="text-sm text-slate-600">Most recent 20</p></div>
      {loadError ? <Card role="status"><p className="font-semibold text-slate-900">Donations couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Please refresh this page in a moment.</p></Card> : donations.length === 0 ? <Card><p className="font-semibold text-slate-900">No donations posted yet.</p><p className="mt-1 text-sm text-slate-600">Your food listings will appear here after you post one.</p></Card> : (
        <div className="grid gap-4 md:grid-cols-2">{donations.map((donation) => <Card key={donation.id} className="overflow-hidden p-0">
          <div className="relative aspect-[16/9] bg-slate-100"><Image src={donation.imageUrl} alt={`${donation.foodName} donation`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
          <div className="p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-lg font-bold text-slate-950">{donation.foodName}</h3><p className="mt-1 text-sm text-slate-600">{donation.quantity} {donation.unit}</p></div><span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{donation.status.replaceAll("_", " ")}</span></div>
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{donation.description}</p>
            <dl className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2"><div><dt className="font-semibold text-slate-800">Pickup area</dt><dd className="mt-0.5 text-slate-600">{donation.area}, {donation.city}</dd></div><div><dt className="font-semibold text-slate-800">Pickup window</dt><dd className="mt-0.5 text-slate-600">{new Date(donation.pickupStartsAt).toLocaleString()} – {new Date(donation.pickupEndsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</dd></div></dl>
            <DonationStatusTimeline statusHistory={donation.statusHistory} status={donation.status} updatedAt={donation.updatedAt} />
          </div>
        </Card>)}</div>
      )}
    </section>
  );
}
