"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { PROPERTY_IMAGE_BUCKET } from "@/lib/supabase/config";

interface Props {
  value: string[];
  onChange: (next: string[]) => void;
}

/**
 * Drag-or-click photo upload straight to Supabase Storage.
 * Keeps a plain string[] of public URLs so it matches the Property type.
 */
export default function ImageUploader({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;

    const supabase = createClient();
    if (!supabase) {
      setError("The database is not connected yet.");
      return;
    }

    setUploading(true);
    setError("");

    const uploaded: string[] = [];

    for (const file of list) {
      if (file.size > 10 * 1024 * 1024) {
        setError(`${file.name} is larger than 10 MB. Please compress it first.`);
        continue;
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PROPERTY_IMAGE_BUCKET)
        .upload(path, file, { cacheControl: "31536000", upsert: false });

      if (uploadError) {
        setError(`Could not upload ${file.name}: ${uploadError.message}`);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(PROPERTY_IMAGE_BUCKET).getPublicUrl(path);

      uploaded.push(publicUrl);
    }

    if (uploaded.length) onChange([...value, ...uploaded]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...value];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging
            ? "border-emerald-500 bg-emerald-50"
            : "border-gray-300 hover:border-emerald-400 hover:bg-gray-50"
        }`}
      >
        <p className="font-medium text-gray-700">
          {uploading ? "Uploading photos…" : "Click here to add photos"}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          Or drag them in. JPG or PNG, up to 10 MB each.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => e.target.files && void uploadFiles(e.target.files)}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {value.length > 0 && (
        <>
          <p className="text-sm text-gray-500">
            The first photo is the one buyers see first. Use the arrows to
            reorder.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {value.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-100"
              >
                <div className="relative aspect-4/3">
                  <Image
                    src={url}
                    alt={`Property photo ${index + 1}`}
                    fill
                    sizes="200px"
                    className="object-cover"
                    unoptimized
                  />
                </div>

                {index === 0 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-600 text-white text-xs font-semibold rounded">
                    Main
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      className="px-2 py-1 text-white text-sm disabled:opacity-30"
                      aria-label="Move left"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === value.length - 1}
                      className="px-2 py-1 text-white text-sm disabled:opacity-30"
                      aria-label="Move right"
                    >
                      →
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="px-2 py-1 text-white text-sm hover:text-red-300"
                    aria-label="Remove photo"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Submitted with the form as one URL per line. */}
      <input type="hidden" name="images" value={value.join("\n")} />
    </div>
  );
}
