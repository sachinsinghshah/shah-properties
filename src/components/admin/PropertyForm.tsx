"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Property } from "@/types";
import ImageUploader from "./ImageUploader";
import { slugify } from "@/lib/slug";

interface Props {
  action: (
    prevState: { error?: string },
    formData: FormData
  ) => Promise<{ error?: string }>;
  property?: Property;
  submitLabel: string;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 mb-1.5">
        {label}
      </label>
      {hint && <p className="text-sm text-gray-500 mb-2">{hint}</p>}
      {children}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {description && (
          <p className="text-sm text-gray-500 mt-1">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

const inputClass =
  "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-60"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

export default function PropertyForm({
  action,
  property,
  submitLabel,
}: Props) {
  const isEdit = Boolean(property);
  const [state, formAction] = useActionState(action, {});

  const [images, setImages] = useState<string[]>(property?.images ?? []);
  const [title, setTitle] = useState(property?.title ?? "");
  const [webAddress, setWebAddress] = useState(property?.id ?? "");
  const [addressTouched, setAddressTouched] = useState(isEdit);

  const [areaValue, setAreaValue] = useState(
    property?.area.value ? String(property.area.value) : ""
  );
  const [price, setPrice] = useState(
    property?.price ? String(property.price) : ""
  );
  const [perYard, setPerYard] = useState(
    property?.pricePerSqYard ? String(property.pricePerSqYard) : ""
  );

  // Live preview of what the total works out to, in words a buyer uses.
  const numericArea = Number(areaValue.replace(/[,\s]/g, "")) || 0;
  const numericPrice = Number(price.replace(/[,\s₹]/g, "")) || 0;
  const numericPerYard = Number(perYard.replace(/[,\s₹]/g, "")) || 0;
  const derivedTotal = numericPrice || numericPerYard * numericArea;
  const derivedPerYard =
    numericPerYard ||
    (numericArea > 0 ? Math.round(numericPrice / numericArea) : 0);

  const inLakh = derivedTotal > 0 ? (derivedTotal / 100000).toFixed(2) : "";

  return (
    <form action={formAction} className="space-y-6 max-w-4xl">
      {isEdit && <input type="hidden" name="id" value={property!.id} />}

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-5 py-4"
        >
          <p className="font-semibold text-red-900 mb-1">
            This did not save.
          </p>
          <p className="text-red-800 text-sm">{state.error}</p>
          <p className="text-red-800 text-sm mt-2">
            Nothing you typed has been lost — fix the problem above and press
            save again.
          </p>
        </div>
      )}

      <Section
        title="The basics"
        description="This is what appears as the headline on the website."
      >
        <Field
          label="Listing title"
          hint="Write it the way a buyer would search. Include the size and the area."
        >
          <input
            name="title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!addressTouched) setWebAddress(slugify(e.target.value));
            }}
            placeholder="200 Sq. Yards Residential Plot in Van Vihar, Kalyanpur"
            className={inputClass}
          />
        </Field>

        {!isEdit && (
          <Field
            label="Web address"
            hint="Filled in automatically from the title. Change it only if you need to."
          >
            <div className="flex items-center gap-1 text-sm">
              <span className="text-gray-500 whitespace-nowrap">
                /properties/
              </span>
              <input
                name="id"
                value={webAddress}
                onChange={(e) => {
                  setAddressTouched(true);
                  setWebAddress(e.target.value);
                }}
                className={inputClass}
              />
            </div>
          </Field>
        )}

        <Field
          label="Location"
          hint="Locality first, then the city. This drives the area pages."
        >
          <input
            name="location"
            required
            defaultValue={property?.location}
            placeholder="Kalyanpur, Van Vihar, Dehradun"
            className={inputClass}
          />
        </Field>

        <Field
          label="Description"
          hint="A few sentences on why this plot is worth seeing. Mention approvals, road access and loan availability."
        >
          <textarea
            name="description"
            rows={6}
            required
            defaultValue={property?.description}
            className={inputClass}
          />
        </Field>
      </Section>

      <Section
        title="Size and price"
        description="Fill in the size, then either the total price or the rate per square yard. The other one is worked out for you."
      >
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Plot size">
            <input
              name="areaValue"
              required
              inputMode="decimal"
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              placeholder="200"
              className={inputClass}
            />
          </Field>

          <Field label="Unit">
            <select
              name="areaUnit"
              defaultValue={property?.area.unit ?? "Sq. Yards"}
              className={inputClass}
            >
              <option>Sq. Yards</option>
              <option>Sq. Metres</option>
              <option>Sq. Feet</option>
              <option>Bigha</option>
              <option>Acre</option>
            </select>
          </Field>

          <Field label="Total price (₹)">
            <input
              name="price"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="2100000"
              className={inputClass}
            />
          </Field>

          <Field label="Rate per sq. yard (₹)">
            <input
              name="pricePerSqYard"
              inputMode="numeric"
              value={perYard}
              onChange={(e) => setPerYard(e.target.value)}
              placeholder="10500"
              className={inputClass}
            />
          </Field>
        </div>

        {derivedTotal > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-900">
            This will show as <strong>₹{inLakh} Lac</strong>
            {derivedPerYard > 0 && (
              <>
                {" "}
                at <strong>₹{derivedPerYard.toLocaleString("en-IN")}</strong> per{" "}
                {property?.area.unit ?? "sq. yard"}
              </>
            )}
            .
          </div>
        )}
      </Section>

      <Section title="Photos" description="Properties with photos get far more enquiries.">
        <ImageUploader value={images} onChange={setImages} />
      </Section>

      <Section
        title="What makes it good"
        description="One point per line. These appear as a tick-list on the listing."
      >
        <Field
          label="Key features"
          hint="For example: MDDA approved, 20 minutes from ISBT, up to 90% bank loan."
        >
          <textarea
            name="features"
            rows={6}
            defaultValue={property?.features.join("\n")}
            placeholder={"MDDA Approved\nNear 4 Lane Chandigarh Highway\nUp to 90% Bank Loan Available\nNo Brokerage"}
            className={inputClass}
          />
        </Field>

        <Field label="Amenities" hint="One per line.">
          <textarea
            name="amenities"
            rows={5}
            defaultValue={property?.amenities.join("\n")}
            placeholder={"Road Connectivity\nElectricity Connection\nWater Supply Available\nClear Title"}
            className={inputClass}
          />
        </Field>

        <Field
          label="What is nearby"
          hint="One per line, using bars to separate: Name | Distance | Category."
        >
          <textarea
            name="nearbyFacilities"
            rows={6}
            defaultValue={property?.nearbyFacilities
              .map((f) => `${f.name} | ${f.distance} | ${f.type}`)
              .join("\n")}
            placeholder={"Hospital | 1 KM | healthcare\nSchool | 2 KM | education\nRailway Station | 4 KM | transport"}
            className={`${inputClass} font-mono text-sm`}
          />
        </Field>
      </Section>

      <Section title="Video and status">
        <Field
          label="YouTube video link"
          hint="Optional. A site walkthrough video raises enquiries a lot."
        >
          <input
            name="videoUrl"
            defaultValue={property?.videoUrl}
            placeholder="https://www.youtube.com/watch?v=..."
            className={inputClass}
          />
        </Field>

        <div className="grid sm:grid-cols-3 gap-5">
          <Field label="Status">
            <select
              name="status"
              defaultValue={property?.status ?? "available"}
              className={inputClass}
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
          </Field>

          <Field label="Type">
            <select
              name="type"
              defaultValue={property?.type ?? "residential"}
              className={inputClass}
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="agricultural">Agricultural</option>
            </select>
          </Field>

          <Field label="Category">
            <select
              name="category"
              defaultValue={property?.category ?? "plot"}
              className={inputClass}
            >
              <option value="plot">Plot</option>
              <option value="farmland">Farmland</option>
              <option value="house">House</option>
              <option value="shop">Shop</option>
            </select>
          </Field>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Date posted">
            <input
              type="date"
              name="postedDate"
              defaultValue={
                property?.postedDate ?? new Date().toISOString().slice(0, 10)
              }
              className={inputClass}
            />
          </Field>

          <Field
            label="Display order"
            hint="Lower numbers appear first. Leave at 0 if unsure."
          >
            <input
              name="sortOrder"
              inputMode="numeric"
              defaultValue="0"
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Contact shown on this listing"
        description="Leave these as they are unless a different person is handling this plot."
      >
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Name">
            <input
              name="agentName"
              defaultValue={property?.agent.name ?? "Roshan Singh Shah"}
              className={inputClass}
            />
          </Field>
          <Field label="Phone">
            <input
              name="agentPhone"
              defaultValue={property?.agent.phone ?? "+91-8383815279"}
              className={inputClass}
            />
          </Field>
          <Field label="Email">
            <input
              name="agentEmail"
              defaultValue={
                property?.agent.email ?? "shahproperties03@gmail.com"
              }
              className={inputClass}
            />
          </Field>
          <Field label="Facebook link">
            <input
              name="agentFacebook"
              defaultValue={property?.agent.facebook}
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <div className="flex items-center gap-3 pb-12">
        <SubmitButton label={submitLabel} />
        <Link
          href="/admin"
          className="px-6 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
