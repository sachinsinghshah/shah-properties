import { createServerSupabase } from "@/lib/supabase/server";
import LeadList, { type Lead } from "@/components/admin/LeadList";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const leads = (data as Lead[] | null) ?? [];
  const newCount = leads.filter((l) => l.status === "new").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Enquiries</h1>
        <p className="text-gray-600 mt-1">
          {leads.length} total
          {newCount > 0 && ` · ${newCount} waiting for a call`}
        </p>
      </div>

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="font-semibold mb-1">Could not read enquiries.</p>
          <p>{error.message}</p>
        </div>
      )}

      <LeadList leads={leads} />
    </div>
  );
}
