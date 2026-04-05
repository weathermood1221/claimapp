export type ExpenseCategory =
  | "transport"
  | "fuel"
  | "toll"
  | "parking"
  | "meals"
  | "accommodation"
  | "medical"
  | "office_supplies"
  | "communication"
  | "entertainment"
  | "training"
  | "other";

export type ClaimStatus = "draft" | "submitted";

export interface Receipt {
  id: string;
  imageId: string;
  thumbnailId: string;
  amount: number;
  date: string; // ISO YYYY-MM-DD
  category: ExpenseCategory;
  description: string;
  merchant: string;
  claimId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Claim {
  id: string;
  title: string;
  description: string;
  status: ClaimStatus;
  receiptIds: string[];
  totalAmount: number;
  claimDate: string;
  submittedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredImage {
  id: string;
  data: Blob;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface StoredThumbnail {
  id: string;
  data: Blob;
  mimeType: string;
  createdAt: string;
}

export interface CategoryInfo {
  value: ExpenseCategory;
  label: string;
  icon: string;
  color: string;
}

export interface DashboardSummary {
  totalReceipts: number;
  unattachedReceipts: number;
  totalClaims: number;
  draftClaims: number;
  submittedClaims: number;
  totalDraftAmount: number;
  totalSubmittedAmount: number;
  monthlySpending: number;
  recentReceipts: Receipt[];
  recentClaims: Claim[];
}
