"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";

type UploadedImage = { imageUrl: string; imagePublicId: string };

export default function DonationForm() {
  const router = useRouter();
  const [image, setImage] = useState<File | null>(null);
  const [foodName, setFoodName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("meals");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [pickupStartsAt, setPickupStartsAt] = useState("");
  const [pickupEndsAt, setPickupEndsAt] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function uploadImage(file: File): Promise<UploadedImage> {
    const formData = new FormData();
    formData.set("image", file);
    const response = await fetch("/api/donations/image", { method: "POST", body: formData });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Image upload failed.");
    return result as UploadedImage;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");

    try {
      if (!image) throw new Error("Add a food photo before posting the donation.");
      if (new Date(pickupStartsAt) <= new Date()) throw new Error("Choose a pickup start time in the future.");
      if (new Date(pickupEndsAt) <= new Date(pickupStartsAt)) throw new Error("Pickup end must be after pickup start.");

      setMessage("Uploading food photo…");
      const uploadedImage = await uploadImage(image);
      setMessage("Saving donation…");

      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          foodName,
          description,
          quantity,
          unit,
          ...uploadedImage,
          location: { address, area, city },
          pickupStartsAt: new Date(pickupStartsAt).toISOString(),
          pickupEndsAt: new Date(pickupEndsAt).toISOString(),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save donation.");

      setMessage("Donation posted. It is now available for volunteer pickup.");
      setImage(null);
      setFoodName("");
      setDescription("");
      setQuantity("1");
      setAddress("");
      setArea("");
      setCity("");
      setPickupStartsAt("");
      setPickupEndsAt("");
      form.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We couldn’t post the donation. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-700">Share surplus food</p>
        <h2 className="mt-1 text-xl font-bold text-slate-950">Post a donation</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Add clear food, quantity, location, and pickup details so a volunteer can coordinate collection.</p>
      </div>

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><TextField id="donation-food-name" label="Food name" value={foodName} onChange={(event) => setFoodName(event.target.value)} minLength={2} maxLength={100} placeholder="For example, prepared lunch boxes" required /></div>
        <div className="sm:col-span-2"><label htmlFor="donation-description" className="mb-1.5 block text-sm font-medium text-slate-800">Description</label><textarea id="donation-description" value={description} onChange={(event) => setDescription(event.target.value)} minLength={10} maxLength={1000} rows={4} placeholder="Describe the food, packaging, and any important handling details." required className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" /></div>

        <TextField id="donation-quantity" label="Quantity" type="number" inputMode="numeric" min={1} max={100000} step={1} value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
        <div className="grid gap-1.5"><label htmlFor="donation-unit" className="text-sm font-medium text-slate-800">Quantity unit</label><select id="donation-unit" value={unit} onChange={(event) => setUnit(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"><option value="meals">Meals</option><option value="servings">Servings</option><option value="packages">Packages</option><option value="boxes">Boxes</option><option value="kg">Kilograms</option></select></div>

        <div className="sm:col-span-2 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><p className="text-sm font-semibold text-slate-900">Pickup location</p></div>
          <div className="sm:col-span-2"><TextField id="donation-address" label="Street address or pickup point" value={address} onChange={(event) => setAddress(event.target.value)} minLength={3} maxLength={200} autoComplete="street-address" required /></div>
          <TextField id="donation-area" label="Area or neighbourhood" value={area} onChange={(event) => setArea(event.target.value)} minLength={2} maxLength={100} required />
          <TextField id="donation-city" label="City" value={city} onChange={(event) => setCity(event.target.value)} minLength={2} maxLength={100} autoComplete="address-level2" required />
        </div>

        <TextField id="pickup-start" label="Pickup available from" type="datetime-local" value={pickupStartsAt} onChange={(event) => setPickupStartsAt(event.target.value)} required />
        <TextField id="pickup-end" label="Pickup available until" type="datetime-local" value={pickupEndsAt} onChange={(event) => setPickupEndsAt(event.target.value)} required />

        <div className="sm:col-span-2 grid gap-1.5">
          <label htmlFor="donation-image" className="text-sm font-medium text-slate-800">Food photo</label>
          <input id="donation-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} required={!image} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:min-h-8 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:font-semibold file:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" />
          <p className="text-sm text-slate-600">JPG, PNG, or WebP. Maximum file size: 4 MB.</p>
        </div>

        {message && <p role="status" aria-live="polite" className="sm:col-span-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900">{message}</p>}
        <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full sm:w-auto">{pending ? "Please wait…" : "Post food donation"}</Button></div>
      </form>
    </Card>
  );
}
