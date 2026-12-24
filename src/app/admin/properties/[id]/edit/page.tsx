import Link from "next/link";
import { notFound } from "next/navigation";
import PropertyForm from "@/components/admin/PropertyForm";
import { updateProperty } from "@/app/admin/actions";
import { createServerSupabase } from "@/lib/supabase/server";
import { rowToProperty, type PropertyRow } from "@/lib/propertyStore";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const property = rowToProperty(data as PropertyRow);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back to properties
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          Edit property
        </h1>
        <Link
          href={`/properties/${property.id}`}
          target="_blank"
          className="text-sm text-emerald-700 hover:underline"
        >
          View this listing on the website →
        </Link>
      </div>

      <PropertyForm
        action={updateProperty}
        property={property}
        submitLabel="Save changes"
      />
    </div>
  );
}
