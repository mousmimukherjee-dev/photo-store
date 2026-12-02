"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function PhotoUploader() {
  const supabase = createClient();
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setErrorMessage("");

    try {
      setUploading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please log in first.");
      }

      if (!file.type.startsWith("image/")) {
        throw new Error("Please upload an image.");
      }

      const filePath = `user_uploads/${user.id}/${crypto.randomUUID()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("photos")
        .upload(filePath, file, { contentType: file.type });

      if (uploadError) throw uploadError;

      const { error: databaseError } = await supabase.from("photos").insert({
        user_id: user.id,
        file_name: file.name,
        storage_path: filePath,
      });

      if (databaseError) throw databaseError;

      router.refresh();
    } catch (error) {
      console.error("upload error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <label className="inline-block cursor-pointer rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800">
        {uploading ? "Uploading..." : "Upload Photo"}
        <input
          type="file"
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading}
          accept="image/*"
        />
      </label>

      {errorMessage && (
        <p className="mt-2 text-sm text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}