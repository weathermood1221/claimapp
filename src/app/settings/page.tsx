"use client";

import { useState } from "react";
import { Download, Upload, Trash2, HardDrive, Heart } from "lucide-react";
import { getAllReceipts, getImage, getThumbnail, createReceipt, saveImage, saveThumbnail } from "@/lib/db-receipts";
import { getAllClaims, createClaim } from "@/lib/db-claims";
import { blobToBase64 } from "@/lib/image-utils";
import { initDB } from "@/lib/db";
import { APP_NAME, APP_VERSION } from "@/lib/constants";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function SettingsPage() {
  const [showClear, setShowClear] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [storageUsed, setStorageUsed] = useState<string | null>(null);

  const estimateStorage = async () => {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      const usedMB = ((est.usage || 0) / 1024 / 1024).toFixed(1);
      setStorageUsed(`${usedMB} MB`);
    } else {
      setStorageUsed("Not available");
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const receipts = await getAllReceipts();
      const claims = await getAllClaims();

      // Export images as base64
      const images: Record<string, { data: string; mimeType: string }> = {};
      const thumbnails: Record<string, { data: string; mimeType: string }> = {};

      for (const r of receipts) {
        const img = await getImage(r.imageId);
        if (img) {
          images[r.imageId] = {
            data: await blobToBase64(img.data),
            mimeType: img.mimeType,
          };
        }
        const thumb = await getThumbnail(r.thumbnailId);
        if (thumb) {
          thumbnails[r.thumbnailId] = {
            data: await blobToBase64(thumb.data),
            mimeType: thumb.mimeType,
          };
        }
      }

      const backup = {
        version: APP_VERSION,
        exportedAt: new Date().toISOString(),
        receipts,
        claims,
        images,
        thumbnails,
      };

      const blob = new Blob([JSON.stringify(backup)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `claimapp-backup-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Export failed:", e);
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      const text = await file.text();
      const backup = JSON.parse(text);

      if (!backup.receipts || !backup.claims) {
        alert("Invalid backup file");
        return;
      }

      // Restore images
      if (backup.images) {
        for (const [id, img] of Object.entries(backup.images)) {
          const { data, mimeType } = img as { data: string; mimeType: string };
          const res = await fetch(data);
          const blob = await res.blob();
          await saveImage({ id, data: blob, mimeType, size: blob.size, createdAt: new Date().toISOString() });
        }
      }

      // Restore thumbnails
      if (backup.thumbnails) {
        for (const [id, thumb] of Object.entries(backup.thumbnails)) {
          const { data, mimeType } = thumb as { data: string; mimeType: string };
          const res = await fetch(data);
          const blob = await res.blob();
          await saveThumbnail({ id, data: blob, mimeType, createdAt: new Date().toISOString() });
        }
      }

      // Restore receipts
      for (const receipt of backup.receipts) {
        await createReceipt(receipt);
      }

      // Restore claims
      for (const claim of backup.claims) {
        await createClaim(claim);
      }

      alert("Data restored successfully!");
    } catch (e) {
      console.error("Import failed:", e);
      alert("Import failed. Please check the file format.");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const handleClearAll = async () => {
    try {
      setClearing(true);
      const db = await initDB();
      const tx = db.transaction(
        ["receipts", "claims", "images", "thumbnails"],
        "readwrite"
      );
      await Promise.all([
        tx.objectStore("receipts").clear(),
        tx.objectStore("claims").clear(),
        tx.objectStore("images").clear(),
        tx.objectStore("thumbnails").clear(),
        tx.done,
      ]);
      setShowClear(false);
      window.location.reload();
    } catch (e) {
      console.error("Clear failed:", e);
    } finally {
      setClearing(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" />

      <div className="p-4 space-y-4">
        {/* Data Backup */}
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-warm-900 flex items-center gap-2">
            <Download size={16} className="text-pink-400" />
            Data Backup
          </h3>
          <p className="text-xs text-warm-700/70">
            Export all your receipts, claims, and images as a backup file.
          </p>
          <Button onClick={handleExport} loading={exporting} className="w-full" size="sm">
            <Download size={14} />
            Export Backup
          </Button>
        </Card>

        {/* Data Restore */}
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-warm-900 flex items-center gap-2">
            <Upload size={16} className="text-pink-400" />
            Restore Data
          </h3>
          <p className="text-xs text-warm-700/70">
            Import a backup file to restore your data.
          </p>
          <label className="block">
            <Button
              variant="secondary"
              className="w-full"
              size="sm"
              loading={importing}
              onClick={() => document.getElementById("import-input")?.click()}
            >
              <Upload size={14} />
              Import Backup
            </Button>
            <input
              id="import-input"
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />
          </label>
        </Card>

        {/* Storage */}
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-warm-900 flex items-center gap-2">
            <HardDrive size={16} className="text-pink-400" />
            Storage
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-xs text-warm-700/70">
              {storageUsed ? `Used: ${storageUsed}` : "Tap to check usage"}
            </span>
            <Button variant="ghost" size="sm" onClick={estimateStorage}>
              Check
            </Button>
          </div>
        </Card>

        {/* Clear Data */}
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-warm-900 flex items-center gap-2">
            <Trash2 size={16} className="text-red-400" />
            Clear All Data
          </h3>
          <p className="text-xs text-warm-700/70">
            Delete all receipts, claims, and images. This cannot be undone!
          </p>
          <Button
            variant="danger"
            onClick={() => setShowClear(true)}
            className="w-full"
            size="sm"
          >
            <Trash2 size={14} />
            Clear All Data
          </Button>
        </Card>

        {/* About with Miffy */}
        <Card className="text-center space-y-2">
          <img
            src="/images/miffy-train.jpg"
            alt="Miffy on adventure"
            className="w-24 h-32 rounded-xl object-cover mx-auto border-2 border-pink-200 shadow-sm"
          />
          <p className="text-sm font-semibold text-warm-900">{APP_NAME}</p>
          <p className="text-xs text-warm-700/50">
            Version {APP_VERSION}
          </p>
          <p className="text-xs text-pink-400 font-medium">
            Made with love for you
          </p>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={showClear}
        onClose={() => setShowClear(false)}
        onConfirm={handleClearAll}
        title="Clear All Data"
        message="This will permanently delete all your receipts, claims, and images. Make sure to export a backup first!"
        confirmText="Clear Everything"
        variant="danger"
        loading={clearing}
      />
    </>
  );
}
