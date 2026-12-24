import Link from "next/link";
import PropertyForm from "@/components/admin/PropertyForm";
import { createProperty } from "@/app/admin/actions";

export default function NewPropertyPage() {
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
          Add a property
        </h1>
      </div>

      <PropertyForm action={createProperty} submitLabel="Publish this property" />
    </div>
  );
}
