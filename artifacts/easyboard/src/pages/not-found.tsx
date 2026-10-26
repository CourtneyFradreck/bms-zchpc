import { Link } from "wouter";
import { Compass } from "lucide-react";
import { useAuth } from "@/lib/auth";

const HOME_BY_ROLE: Record<string, string> = {
  admin: "/secretary",
  member: "/board",
  management: "/management",
  observer: "/observer",
};

export default function NotFound() {
  const { user } = useAuth();
  const home = (user && HOME_BY_ROLE[user.role]) || "/";

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f5f7fc] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#e4e8f0] p-8 text-center">
        <div className="mx-auto w-12 h-12 bg-[#f5f7fc] text-[#1457e6] rounded-xl flex items-center justify-center mb-5">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold text-[#03123e]">Page not found</h1>
        <p className="mt-2 text-sm text-[#667085]">
          The page you're looking for doesn't exist or you don't have access to it.
        </p>
        <Link href={home}>
          <a className="inline-block mt-6 px-4 py-2 bg-[#1457e6] text-white text-sm font-medium rounded-xl hover:bg-[#1046b8] transition-colors">
            {user ? "Back to your dashboard" : "Go to sign in"}
          </a>
        </Link>
      </div>
    </div>
  );
}
