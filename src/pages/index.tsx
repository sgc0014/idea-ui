import { getAuthToken } from "@/lib/http-client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = getAuthToken();
    const checkAuth = () => {
      if (token) {
        router.push("/dashboard/agents");
      } else {
        router.push("/auth/login");
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <Loader2 className="animate-spin size-12" />
    </div>
  );
}
