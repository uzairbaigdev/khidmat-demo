export type FoodRequestForMatching = {
  id: string;
  mealsRequested: number;
  urgency: string;
  area: string;
  city: string;
};

export type DonationForMatching = {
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
};

export type FoodDonationMatch = {
  requestId: string;
  requestArea: string;
  requestCity: string;
  mealsRequested: number;
  urgency: string;
  donation: DonationForMatching;
  score: number;
  quantityFit: "enough" | "partial" | "review";
  reasons: string[];
};

function normalized(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, " ");
}

export function matchFoodDonations(
  requests: FoodRequestForMatching[],
  donations: DonationForMatching[],
  now = new Date(),
): FoodDonationMatch[] {
  const matches: FoodDonationMatch[] = [];

  for (const request of requests) {
    for (const donation of donations) {
      if (normalized(request.city) !== normalized(donation.city)) continue;
      const pickupEndsAt = new Date(donation.pickupEndsAt);
      if (!Number.isFinite(pickupEndsAt.getTime()) || pickupEndsAt < now) continue;

      const sameArea = normalized(request.area) === normalized(donation.area);
      const comparableQuantity = ["meals", "servings"].includes(donation.unit.toLocaleLowerCase());
      const quantityFit: FoodDonationMatch["quantityFit"] = !comparableQuantity
        ? "review"
        : donation.quantity >= request.mealsRequested
          ? "enough"
          : "partial";
      const scoreParts = [50, sameArea ? 25 : 0];
      const reasons = ["Same city"];
      if (sameArea) reasons.push("Same neighbourhood");
      if (quantityFit === "enough") {
        scoreParts.push(20);
        reasons.push("Quantity meets the meal request");
      } else if (quantityFit === "partial") {
        scoreParts.push(10);
        reasons.push("Could cover part of the meal request");
      } else {
        scoreParts.push(5);
        reasons.push("Donation quantity needs team review");
      }
      if (request.urgency === "urgent") {
        scoreParts.push(5);
        reasons.push("Urgent family request");
      }
      if (pickupEndsAt.getTime() - now.getTime() <= 24 * 60 * 60 * 1000) {
        scoreParts.push(5);
        reasons.push("Pickup window closes within 24 hours");
      }

      matches.push({
        requestId: request.id,
        requestArea: request.area,
        requestCity: request.city,
        mealsRequested: request.mealsRequested,
        urgency: request.urgency,
        donation,
        score: Math.min(100, scoreParts.reduce((total, value) => total + value, 0)),
        quantityFit,
        reasons,
      });
    }
  }

  return matches.sort((left, right) => right.score - left.score || left.donation.pickupStartsAt.localeCompare(right.donation.pickupStartsAt));
}
