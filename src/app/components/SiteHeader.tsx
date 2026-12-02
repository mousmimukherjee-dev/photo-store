import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "./SignOutButton";

export default async function SiteHeader() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="flex h-[68px] items-center justify-between border-b border-black/10">
      <Link href="/photos" className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d7f36a] text-lg font-bold text-black">
          s
        </span>

        <span className="text-xl font-semibold tracking-tight">
          snapspace<span className="text-[#a1b84d]">.</span>
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-[#77796f] sm:block">
          Your space to share
        </span>

        {user ? (
          <SignOutButton />
        ) : (
          <Link
            href="/signin"
            className="rounded-lg bg-black px-4 py-2 font-bold text-white hover:bg-gray-800"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}