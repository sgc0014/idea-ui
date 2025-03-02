import { getAuthToken } from "@/lib/http-client";
import { redirectWithQueryParam } from "@/lib/routing-utils";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = getAuthToken();
    const redirectPath = token ? "/dashboard/agents" : "/auth/login";
    const redirectUrl = redirectWithQueryParam(router.query, redirectPath);
    router.push(redirectUrl);
  }, [router]);

  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <Loader2 className="animate-spin size-12 text-text" />
    </div>
  );
}
