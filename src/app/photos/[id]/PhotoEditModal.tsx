"use client";

import { useState } from "react";
import { updatePhoto } from "../actions";

type Props = {
  photoId: string;
  title: string;
};

export default function PhotoEditModal({ photoId, title }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Edit photo"
        title="Edit photo"
        className="absolute right-4 top-4 z-10 rounded-full bg-white p-3 text-gray-800 shadow-md opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Edit photo</h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-2xl text-gray-500 hover:text-black"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form action={updatePhoto} className="space-y-4">
              <input type="hidden" name="photoId" value={photoId} />

              <div>
                <label
                  htmlFor="title"
                  className="mb-1 block text-sm font-medium"
                >
                  Photo title
                </label>
                <input
                  id="title"
                  name="title"
                  defaultValue={title}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label
                  htmlFor="photo"
                  className="mb-1 block text-sm font-medium"
                >
                  Replace photo
                </label>
                <input
                  id="photo"
                  name="photo"
                  type="file"
                  accept="image/*"
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Leave empty to keep the current photo.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
