"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Property } from "@/types";
import { deleteProperty, setPropertyStatus } from "@/app/admin/actions";

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-800",
  reserved: "bg-amber-100 text-amber-800",
  sold: "bg-gray-200 text-gray-700",
};

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} Lac`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function PropertyList({
  properties,
}: {
  properties: Property[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function handleStatus(id: string, status: string) {
    setError("");
    startTransition(async () => {
      const result = await setPropertyStatus(id, status);
      if (!result.ok) setError(result.error ?? "Could not update the status.");
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setError("");
    startTransition(async () => {
      const result = await deleteProperty(id);
      if (!result.ok) setError(result.error ?? "Could not delete the listing.");
      setConfirmingId(null);
      router.refresh();
    });
  }

  if (properties.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <h2 className="text-lg font-bold text-gray-900 mb-2">
          No listings yet
        </h2>
        <p className="text-gray-600 mb-6">
          Add your first property, or import the ones already on the website.
        </p>
        <Link
          href="/admin/properties/new"
          className="inline-block px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
        >
          Add a property
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {properties.map((property) => (
        <div
          key={property.id}
          className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-4"
        >
          <div className="relative w-full sm:w-36 h-28 shrink-0 rounded-lg overflow-hidden bg-gray-100">
            {property.images[0] && (
              <Image
                src={property.images[0]}
                alt={property.title}
                fill
                sizes="150px"
                className="object-cover"
                unoptimized
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3 flex-wrap">
              <h3 className="font-semibold text-gray-900 leading-snug">
                {property.title}
              </h3>
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${
                  STATUS_STYLES[property.status] ?? STATUS_STYLES.available
                }`}
              >
                {property.status}
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-1">{property.location}</p>

            <p className="text-sm text-gray-700 mt-2">
              <strong>{formatPrice(property.price)}</strong>
              {" · "}
              {property.area.value} {property.area.unit}
              {property.images.length > 0 && ` · ${property.images.length} photo${property.images.length === 1 ? "" : "s"}`}
            </p>
          </div>

          <div className="flex sm:flex-col items-start gap-2 shrink-0">
            <Link
              href={`/admin/properties/${property.id}/edit`}
              className="px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
            >
              Edit
            </Link>

            <select
              value={property.status}
              disabled={pending}
              onChange={(e) => handleStatus(property.id, e.target.value)}
              className="px-2 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 disabled:opacity-50"
              aria-label={`Status for ${property.title}`}
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>

            {confirmingId === property.id ? (
              <div className="flex gap-1">
                <button
                  onClick={() => handleDelete(property.id)}
                  disabled={pending}
                  className="px-2 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  onClick={() => setConfirmingId(null)}
                  className="px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Keep
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmingId(property.id)}
                className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
