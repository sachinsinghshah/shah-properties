"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { importStaticProperties } from "@/app/admin/actions";

/**
 * Copies the properties that are hard-coded in the project into the
 * database, so the admin panel starts out showing what the site shows.
 */
export default function ImportButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleImport() {
    setMessage("");
    startTransition(async () => {
      const result = await importStaticProperties();
      if (!result.ok) {
        setMessage(result.error ?? "Import failed.");
        return;
      }
      setMessage(
        result.imported === 0
          ? "Everything is already imported."
          : `Imported ${result.imported} propert${
              result.imported === 1 ? "y" : "ies"
            }.`
      );
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={handleImport}
        disabled={pending}
        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
      >
        {pending ? "Importing…" : "Import existing properties"}
      </button>
      {message && <span className="text-sm text-gray-600">{message}</span>}
    </div>
  );
}
