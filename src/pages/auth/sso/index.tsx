import { useSSOCallback } from "@/hooks/data-fetching/useAuth";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function SSO() {
  const searchParams = useSearchParams();
  const { mutate: sendCode } = useSSOCallback();
  useEffect(() => {
    const code = searchParams.get("code")?.trim();
    // const realms = searchParams.get("realms") || "ideaboxai";
    if (code) {
      sendCode(
        {
          authCode: code,
          redirectUri: process.env.NEXT_PUBLIC_SSO_REDIRECT_URI || "http://localhost:3000/auth/sso"
          // realm: realms
        },
        {
          onSuccess() {
            toast({
              title: "Login successful",
              variant: "default"
            });
          },
          onError: (error) => {
            // Handle error (already handled in mutation, but can add additional handling)
            console.error("Login error:", error.message);
          }
        }
      );
    }
  }, [searchParams, sendCode]);

  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <Loader2 className="animate-spin size-12" />
    </div>
  );
}
