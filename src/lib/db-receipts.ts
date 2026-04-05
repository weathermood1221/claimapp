import { initDB } from "@/lib/db";
import type { Receipt, StoredImage, StoredThumbnail } from "@/types";

export async function createReceipt(receipt: Receipt): Promise<void> {
  const db = await initDB();
  await db.put("receipts", receipt);
}

export async function getReceipt(id: string): Promise<Receipt | undefined> {
  const db = await initDB();
  return db.get("receipts", id) as Promise<Receipt | undefined>;
}

export async function getAllReceipts(): Promise<Receipt[]> {
  const db = await initDB();
  const receipts = (await db.getAll("receipts")) as Receipt[];
  return receipts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getUnattachedReceipts(): Promise<Receipt[]> {
  const db = await initDB();
  const all = (await db.getAll("receipts")) as Receipt[];
  return all
    .filter((r) => r.claimId === null)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getReceiptsByClaim(
  claimId: string
): Promise<Receipt[]> {
  const db = await initDB();
  return db.getAllFromIndex("receipts", "by-claimId", claimId) as Promise<Receipt[]>;
}

export async function updateReceipt(receipt: Receipt): Promise<void> {
  const db = await initDB();
  await db.put("receipts", receipt);
}

export async function deleteReceipt(id: string): Promise<void> {
  const db = await initDB();
  const receipt = (await db.get("receipts", id)) as Receipt | undefined;
  if (receipt) {
    const tx = db.transaction(
      ["receipts", "images", "thumbnails"],
      "readwrite"
    );
    await Promise.all([
      tx.objectStore("receipts").delete(id),
      tx.objectStore("images").delete(receipt.imageId),
      tx.objectStore("thumbnails").delete(receipt.thumbnailId),
      tx.done,
    ]);
  }
}

export async function saveImage(image: StoredImage): Promise<void> {
  const db = await initDB();
  await db.put("images", image);
}

export async function getImage(
  id: string
): Promise<StoredImage | undefined> {
  const db = await initDB();
  return db.get("images", id) as Promise<StoredImage | undefined>;
}

export async function saveThumbnail(
  thumb: StoredThumbnail
): Promise<void> {
  const db = await initDB();
  await db.put("thumbnails", thumb);
}

export async function getThumbnail(
  id: string
): Promise<StoredThumbnail | undefined> {
  const db = await initDB();
  return db.get("thumbnails", id) as Promise<StoredThumbnail | undefined>;
}

export async function deleteImage(id: string): Promise<void> {
  const db = await initDB();
  await db.delete("images", id);
}

export async function deleteThumbnail(id: string): Promise<void> {
  const db = await initDB();
  await db.delete("thumbnails", id);
}
