import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { deletePhoto, addComment } from "../actions";
import PhotoEditModal from "./PhotoEditModal";

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: photo, error } = await supabase
    .from("photos")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !photo) {
    notFound();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: imageData } = supabase.storage
    .from("photos")
    .getPublicUrl(photo.storage_path);

  const isOwner = user?.id === photo.user_id;

  const { data: commentsData, error: commentError } = await supabase
    .from("comments")
    .select("*")
    .eq("photo_id", photo.id)
    .order("created_at", { ascending: true });

  if (commentError) {
    console.error("Error loading comments:", commentError);
  }

  const comments = commentsData ?? [];

  const userIds = Array.from(
    new Set([photo.user_id, ...comments.map((c) => c.user_id)]),
  );

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, show_name")
    .in("id", userIds);

  const nameById = new Map(
    (profiles ?? []).map((p) => [
      p.id,
      p.show_name && p.display_name?.trim()
        ? p.display_name
        : "Community member",
    ]),
  );

  const ownerName = nameById.get(photo.user_id) ?? "Community member";

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="group relative">
          <img
            src={imageData.publicUrl}
            alt={photo.title || photo.file_name}
            className="w-full rounded-xl object-contain"
          />

          {isOwner && (
            <PhotoEditModal
              photoId={photo.id}
              title={photo.title || photo.file_name}
            />
          )}
        </div>

        <div className="space-y-4">
          <h1 className="text-2xl font-semibold">
            {photo.title || photo.file_name}
          </h1>

          <p className="text-sm text-gray-500">Created by {ownerName}</p>

          {photo.content && (
            <p className="text-gray-700">{photo.content}</p>
          )}

          <a
            href={imageData.publicUrl}
            download={photo.file_name}
            className="inline-block rounded-lg border px-4 py-2 hover:bg-gray-100"
          >
            Download photo
          </a>

          {isOwner && (
            <form action={deletePhoto.bind(null, photo.id)}>
              <button
                type="submit"
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Delete photo
              </button>
            </form>
          )}
        </div>
      </div>

      <section className="mt-12 max-w-2xl">
        <h2 className="mb-5 text-xl font-semibold">
          Comments
          <span className="ml-2 text-sm font-normal text-gray-500">
            ({comments.length})
          </span>
        </h2>

        {comments.length === 0 ? (
          <p className="text-sm text-gray-500">
            No comments yet. Be the first to say something.
          </p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
            {comments.map((comment) => (
              <li key={comment.id} className="px-4 py-3">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-gray-900">
                    {nameById.get(comment.user_id) ?? "Community member"}
                  </span>
                  <time
                    dateTime={comment.created_at}
                    className="text-xs text-gray-400"
                  >
                    {new Date(comment.created_at).toLocaleDateString("sv-SE")}
                  </time>
                </div>
                <p className="whitespace-pre-wrap text-gray-700">
                  {comment.comment}
                </p>
              </li>
            ))}
          </ul>
        )}

        {user ? (
          <form action={addComment} className="mt-6 space-y-3">
            <input type="hidden" name="photoId" value={photo.id} />

            <label htmlFor="comment" className="sr-only">
              Write a comment
            </label>
            <textarea
              id="comment"
              name="comment"
              required
              placeholder="Write a comment..."
              rows={3}
              className="w-full resize-y rounded-xl border border-gray-300 bg-white p-3 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Post comment
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-6 text-sm text-gray-500">Sign in to leave a comment.</p>
        )}
      </section>
    </main>
  );
}