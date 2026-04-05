import { openDB, IDBPDatabase } from "idb";
import { DB_NAME, DB_VERSION } from "@/lib/constants";

// We use untyped openDB since the idb DBSchema generics
// have strict constraints on index types. We handle typing
// at the CRUD layer instead.

let dbPromise: Promise<IDBPDatabase> | null = null;

export function initDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Receipts store
        const receiptStore = db.createObjectStore("receipts", {
          keyPath: "id",
        });
        receiptStore.createIndex("by-date", "date");
        receiptStore.createIndex("by-category", "category");
        receiptStore.createIndex("by-claimId", "claimId");
        receiptStore.createIndex("by-createdAt", "createdAt");

        // Claims store
        const claimStore = db.createObjectStore("claims", {
          keyPath: "id",
        });
        claimStore.createIndex("by-status", "status");
        claimStore.createIndex("by-claimDate", "claimDate");
        claimStore.createIndex("by-createdAt", "createdAt");

        // Images store
        db.createObjectStore("images", { keyPath: "id" });

        // Thumbnails store
        db.createObjectStore("thumbnails", { keyPath: "id" });
      },
    });
  }
  return dbPromise;
}
