import { CategoryInfo } from "@/types";

export const EXPENSE_CATEGORIES: CategoryInfo[] = [
  { value: "transport", label: "Transport (Grab/Taxi/MRT)", icon: "Car", color: "bg-blue-100 text-blue-700" },
  { value: "fuel", label: "Petrol / Fuel", icon: "Fuel", color: "bg-orange-100 text-orange-700" },
  { value: "toll", label: "Toll", icon: "Milestone", color: "bg-yellow-100 text-yellow-700" },
  { value: "parking", label: "Parking", icon: "ParkingCircle", color: "bg-indigo-100 text-indigo-700" },
  { value: "meals", label: "Meals & Beverages", icon: "UtensilsCrossed", color: "bg-red-100 text-red-700" },
  { value: "accommodation", label: "Accommodation / Hotel", icon: "Hotel", color: "bg-purple-100 text-purple-700" },
  { value: "medical", label: "Medical", icon: "Heart", color: "bg-green-100 text-green-700" },
  { value: "office_supplies", label: "Office Supplies", icon: "Paperclip", color: "bg-gray-100 text-gray-700" },
  { value: "communication", label: "Phone / Internet", icon: "Phone", color: "bg-teal-100 text-teal-700" },
  { value: "entertainment", label: "Entertainment (Client)", icon: "Wine", color: "bg-pink-100 text-pink-700" },
  { value: "training", label: "Training / Seminar", icon: "GraduationCap", color: "bg-cyan-100 text-cyan-700" },
  { value: "other", label: "Other", icon: "MoreHorizontal", color: "bg-slate-100 text-slate-700" },
];

export function getCategoryInfo(value: string): CategoryInfo {
  return EXPENSE_CATEGORIES.find((c) => c.value === value) ?? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}
