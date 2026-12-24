"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { setLeadStatus } from "@/app/admin/actions";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  property_id: string | null;
  source: string;
  status: string;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  new: "bg-amber-100 text-amber-900",
  contacted: "bg-blue-100 text-blue-900",
  visiting: "bg-purple-100 text-purple-900",
  closed: "bg-emerald-100 text-emerald-900",
  lost: "bg-gray-200 text-gray-600",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN");
}

export default function LeadList({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleStatus(id: string, status: string) {
    setError("");
    startTransition(async () => {
      const result = await setLeadStatus(id, status);
      if (!result.ok) setError(result.error ?? "Could not update.");
      router.refresh();
    });
  }

  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <h2 className="text-lg font-bold text-gray-900 mb-2">
          No enquiries yet
        </h2>
        <p className="text-gray-600">
          Every message sent through the website contact form will appear here.
        </p>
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

      {leads.map((lead) => (
        <div
          key={lead.id}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900">{lead.name}</h3>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${
                    STATUS_STYLES[lead.status] ?? STATUS_STYLES.new
                  }`}
                >
                  {lead.status}
                </span>
                <span className="text-xs text-gray-400">
                  {timeAgo(lead.created_at)} · {lead.source}
                </span>
              </div>

              <div className="flex gap-4 mt-1.5 text-sm flex-wrap">
                {lead.phone && (
                  <a
                    href={`tel:${lead.phone}`}
                    className="text-emerald-700 font-medium hover:underline"
                  >
                    {lead.phone}
                  </a>
                )}
                {lead.phone && (
                  <a
                    href={`https://wa.me/${lead.phone.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-medium hover:underline"
                  >
                    WhatsApp
                  </a>
                )}
                {lead.email && (
                  <a
                    href={`mailto:${lead.email}`}
                    className="text-gray-600 hover:underline"
                  >
                    {lead.email}
                  </a>
                )}
              </div>

              {lead.message && (
                <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">
                  {lead.message}
                </p>
              )}

              {lead.property_id && (
                <p className="text-xs text-gray-500 mt-2">
                  Asked about: {lead.property_id}
                </p>
              )}
            </div>

            <select
              value={lead.status}
              disabled={pending}
              onChange={(e) => handleStatus(lead.id, e.target.value)}
              className="px-2 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 disabled:opacity-50 shrink-0"
              aria-label={`Status for ${lead.name}`}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="visiting">Site visit</option>
              <option value="closed">Closed</option>
              <option value="lost">Lost</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}
