import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { rowToProperty, type PropertyRow } from "@/lib/propertyStore";
import PropertyList from "@/components/admin/PropertyList";
import ImportButton from "@/components/admin/ImportButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const supabase = await createServerSupabase();

  if (!supabase) return null;

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("posted_date", { ascending: false });

  const properties = (data as PropertyRow[] | null)?.map(rowToProperty) ?? [];

  const counts = {
    total: properties.length,
    available: properties.filter((p) => p.status === "available").length,
    sold: properties.filter((p) => p.status === "sold").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your properties</h1>
          <p className="text-gray-600 mt-1">
            {counts.total} listing{counts.total === 1 ? "" : "s"} ·{" "}
            {counts.available} available · {counts.sold} sold
          </p>
        </div>
        <Link
          href="/admin/properties/new"
          className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
        >
          Add a property
        </Link>
      </div>

      {saved && (
        <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
          Saved. The website updates within a few seconds.
        </p>
      )}

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="font-semibold mb-1">Could not read the database.</p>
          <p>{error.message}</p>
          <p className="mt-2">
            If this says the table does not exist, run the SQL in{" "}
            <code className="bg-red-100 px-1 rounded">
              supabase/migrations/0001_init.sql
            </code>{" "}
            first.
          </p>
        </div>
      )}

      <ImportButton />

      <PropertyList properties={properties} />
    </div>
  );
}
