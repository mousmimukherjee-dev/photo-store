"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function deletePhoto(photoId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id,user_id,storage_path")
    .eq("id", photoId)
    .eq("user_id", user.id)
    .single();

  if (photoError || !photo) {
    console.error("Photo not found or user is not the owner", photoError);
    return;
  }

  const { error: storageError } = await supabase.storage
    .from("photos")
    .remove([photo.storage_path]);

  if (storageError) {
    console.error("storage delete error", storageError);
    return;
  }

  const { error: databaseError } = await supabase
    .from("photos")
    .delete()
    .eq("id", photo.id)
    .eq("user_id", user.id);

  if (databaseError) {
    console.error("Database delete error", databaseError);
    return;
  }

  revalidatePath("/photos");
  redirect("/photos");
}

export async function addComment(formData: FormData) {
  const photoId = formData.get("photoId");
  const comment = formData.get("comment");

  if (typeof photoId !== "string" || typeof comment !== "string") {
    console.log("Invalid form values");
    return;
  }

  const commentText = comment.trim();

  if (!commentText) {
    console.log("Comment is empty");
    return;
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("STOP: No logged-in user");
    return;
  }

  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id")
    .eq("id", photoId)
    .maybeSingle();

  if (photoError || !photo) {
    console.log("Photo not found");
    return;
  }

  const { error: insertError } = await supabase.from("comments").insert({
    photo_id: photoId,
    user_id: user.id,
    comment: commentText,
  });

  if (insertError) {
    console.error("COMMENT INSERT FAILED:", insertError);
    return;
  }

  revalidatePath(`/photos/${photoId}`);
}

export async function updatePhoto(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const photoId = String(formData.get("photoId") || "");
  const title = String(formData.get("title") || "").trim();
  const file = formData.get("photo");

  if (!photoId || !title) {
    throw new Error("Photo ID and title are required.");
  }

  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id, user_id, storage_path, file_name, content")
    .eq("id", photoId)
    .eq("user_id", user.id)
    .single();

  if (photoError || !photo) {
    throw new Error("Photo not found or you do not have permission.");
  }

  let newStoragePath = photo.storage_path;
  let newFileName = photo.file_name;

  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please upload an image.");
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Image must be smaller than 10 MB.");
    }

    newFileName = file.name;
    newStoragePath = `user_uploads/${user.id}/${crypto.randomUUID()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("photos")
      .upload(newStoragePath, file, {
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }
  }

  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${photoId}`;

  const { data: updated, error: updateError } = await supabase
    .from("photos")
    .update({
      title,
      slug,
      storage_path: newStoragePath,
      file_name: newFileName,
    })
    .eq("id", photoId)
    .eq("user_id", user.id)
    .select();

  if (updateError) {
    if (newStoragePath !== photo.storage_path) {
      await supabase.storage.from("photos").remove([newStoragePath]);
    }

    throw new Error(updateError.message);
  }

  if (!updated || updated.length === 0) {
    if (newStoragePath !== photo.storage_path) {
      await supabase.storage.from("photos").remove([newStoragePath]);
    }

    throw new Error(
      "Update was blocked. Check the photos UPDATE policy in Supabase.",
    );
  }

  if (newStoragePath !== photo.storage_path) {
    await supabase.storage.from("photos").remove([photo.storage_path]);
  }

  revalidatePath(`/photos/${photoId}`);
  revalidatePath("/photos");

  redirect(`/photos/${photoId}`);
}

async function saveProfileChoice(
  userId: string,
  values: { display_name?: string | null; show_name: boolean },
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .update(values)
    .eq("id", userId)
    .select();

  if (error) {
    return error;
  }

  if (data && data.length > 0) {
    return null;
  }

  const { error: insertError } = await supabase
    .from("profiles")
    .insert({ id: userId, ...values });

  return insertError;
}

export async function setDisplayName(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const displayName = String(formData.get("displayName") || "").trim();

  if (displayName.length < 2) {
    return;
  }

  const error = await saveProfileChoice(user.id, {
    display_name: displayName,
    show_name: true,
  });

  if (error) {
    console.error("Display name update error:", error);
    return;
  }

  await supabase.auth.updateUser({
    data: { display_name: displayName },
  });

  revalidatePath("/photos");
}

export async function keepNameAnonymous() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const error = await saveProfileChoice(user.id, { show_name: false });

  if (error) {
    console.error("Anonymous choice error:", error);
    return;
  }

  revalidatePath("/photos");
}