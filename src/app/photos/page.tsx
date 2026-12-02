import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PhotoGrid from "../components/PhotoGrid";
import PhotoUploader from "../components/PhotoUploader";
import SiteHeader from "../components/SiteHeader";
import { setDisplayName, keepNameAnonymous } from "./actions";

export default async function Photos({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let needsChoice = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("show_name")
      .eq("id", user.id)
      .maybeSingle();

    needsChoice = profile?.show_name == null;
  }

  return (
    <main id="top" className="min-h-screen bg-[#f7f7f5] text-[#20211e]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">
        {/* <SiteHeader /> */}

        {needsChoice && (
          <section className="mt-5 rounded-2xl border border-[#d7f36a] bg-white p-4 shadow-sm">
            <h2 className="text-lg font-medium">
              Do you want others to know your name?
            </h2>
            <p className="mt-1 text-sm text-[#77796f]">
              If you choose to share it, your photos will show &quot;Created
              by&quot; with the name you enter. Otherwise they&apos;ll show
              &quot;Community member&quot;.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <form action={setDisplayName} className="flex flex-wrap gap-3">
                <input
                  name="displayName"
                  minLength={2}
                  required
                  placeholder="Your name"
                  className="rounded-lg border p-2"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-black px-4 py-2 text-white"
                >
                  Yes, show my name
                </button>
              </form>

              <form action={keepNameAnonymous}>
                <button
                  type="submit"
                  className="rounded-lg border px-4 py-2 hover:bg-gray-100"
                >
                  Keep it private
                </button>
              </form>
            </div>
          </section>
        )}

        <section className="relative mt-5 flex min-h-[250px] items-end overflow-hidden rounded-2xl sm:min-h-[270px]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-black/10" />

          <div className="relative z-10 max-w-2xl px-6 py-7 sm:px-9 sm:py-8">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d7f36a] sm:text-xs">
              A community for every perspective
            </p>

            <h1 className="text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-5xl">
              The world, through your lens.
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
              Discover new perspectives and share the moments that stay with
              you.
            </p>

            <a
              href="#gallery"
              className="mt-5 inline-flex items-center gap-3 rounded-full bg-[#d7f36a] px-4 py-2.5 text-sm font-semibold text-[#20211e] transition-colors hover:bg-white"
            >
              Explore the gallery
              <span aria-hidden="true">↘</span>
            </a>
          </div>
        </section>

        <section className="my-6 rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
          {user ? (
            <>
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-medium tracking-tight">
                    Share a moment<span className="text-[#a1b84d]">.</span>
                  </h2>

                  <p className="mt-1 text-sm text-[#77796f]">
                    Add a photo to the SnapSpace community.
                  </p>
                </div>

                <span className="hidden text-xs text-[#85877c] sm:block">
                  Your view matters.
                </span>
              </div>

              <PhotoUploader />
            </>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-medium tracking-tight">
                  Want to share a moment?
                </h2>
                <p className="mt-1 text-sm text-[#77796f]">
                  Sign in to upload photos and leave comments.
                </p>
              </div>

              <Link
                href="/signin"
                className="inline-block rounded-lg bg-black px-4 py-2 text-center text-white hover:bg-gray-800"
              >
                Sign in
              </Link>
            </div>
          )}
        </section>

        <section id="gallery" className="pb-8">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#85877c]">
                A window into other worlds
              </p>

              <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
                Fresh perspectives
                <span className="text-[#a1b84d]">.</span>
              </h2>
            </div>

            <form action="/photos" method="get" className="flex gap-2">
              <input
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search by title or file name"
                className="w-full rounded-lg border border-gray-300 bg-white p-2 text-sm sm:w-72"
              />
              <button
                type="submit"
                className="rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
              >
                Search
              </button>
              {q && (
                <Link
                  href="/photos"
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Clear
                </Link>
              )}
            </form>
          </div>

          <PhotoGrid query={q} />
        </section>

        <footer className="flex items-center justify-between border-t border-black/10 py-4 text-xs text-[#85877c]">
          <p className="font-medium text-[#33352f]">
            snapspace<span className="text-[#a1b84d]">.</span>
          </p>

          <p>Made for moments worth sharing.</p>
        </footer>
      </div>
    </main>
  );
}