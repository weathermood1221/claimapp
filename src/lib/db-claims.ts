import { initDB } from "@/lib/db";
import type { Claim, ClaimStatus } from "@/types";

export async function createClaim(claim: Claim): Promise<void> {
  const db = await initDB();
  const tx = db.transaction(["claims", "receipts"], "readwrite");
  const claimStore = tx.objectStore("claims");
  const receiptStore = tx.objectStore("receipts");

  await claimStore.put(claim);

  for (const receiptId of claim.receiptIds) {
    const receipt = await receiptStore.get(receiptId);
    if (receipt) {
      receipt.claimId = claim.id;
      receipt.updatedAt = new Date().toISOString();
      await receiptStore.put(receipt);
    }
  }

  await tx.done;
}

export async function getClaim(id: string): Promise<Claim | undefined> {
  const db = await initDB();
  return db.get("claims", id) as Promise<Claim | undefined>;
}

export async function getAllClaims(): Promise<Claim[]> {
  const db = await initDB();
  const claims = (await db.getAll("claims")) as Claim[];
  return claims.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getClaimsByStatus(
  status: ClaimStatus
): Promise<Claim[]> {
  const db = await initDB();
  const claims = (await db.getAllFromIndex(
    "claims",
    "by-status",
    status
  )) as Claim[];
  return claims.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function updateClaim(claim: Claim): Promise<void> {
  const db = await initDB();
  await db.put("claims", claim);
}

export async function deleteClaim(id: string): Promise<void> {
  const db = await initDB();
  const claim = (await db.get("claims", id)) as Claim | undefined;
  if (!claim) return;

  const tx = db.transaction(["claims", "receipts"], "readwrite");
  const claimStore = tx.objectStore("claims");
  const receiptStore = tx.objectStore("receipts");

  await claimStore.delete(id);

  for (const receiptId of claim.receiptIds) {
    const receipt = await receiptStore.get(receiptId);
    if (receipt) {
      receipt.claimId = null;
      receipt.updatedAt = new Date().toISOString();
      await receiptStore.put(receipt);
    }
  }

  await tx.done;
}

export async function markAsSubmitted(id: string): Promise<void> {
  const db = await initDB();
  const claim = (await db.get("claims", id)) as Claim | undefined;
  if (!claim) return;

  claim.status = "submitted";
  claim.submittedDate = new Date().toISOString();
  claim.updatedAt = new Date().toISOString();
  await db.put("claims", claim);
}

export async function revertToDraft(id: string): Promise<void> {
  const db = await initDB();
  const claim = (await db.get("claims", id)) as Claim | undefined;
  if (!claim) return;

  claim.status = "draft";
  claim.submittedDate = null;
  claim.updatedAt = new Date().toISOString();
  await db.put("claims", claim);
}
