import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { H3, Small } from "@/components/ui/typography";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";

export default function ForgotPassword() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-gradient-to-br from-[#e6d9fc] via-[#f5f5ff] to-[#d6e4ff] dark:bg-gradient-to-br dark:from-[#1b102d] dark:via-[#121212] dark:to-[#1a2340]">
      <H3 className="absolute top-7 left-12 z-40">IdeaBoxAI</H3>
      <Image
        src={theme === "light" ? "/login-bg-1.png" : "/login-bg-1-dark.png"}
        alt=""
        width={757}
        height={623}
        className="absolute top-0 left-0"
      />
      <Image
        src={theme === "light" ? "/login-bg-2.png" : "/login-bg-2-dark.png"}
        alt=""
        width={661}
        height={314}
        className="absolute bottom-0 right-0"
      />
      <div className="w-full max-w-md space-y-8 bg-white/90 dark:bg-[#131929] p-8 rounded-xl shadow-[0px_0px_20px_0px_rgba(47,43,76,0.10)] z-10">
        <div className="text-center space-y-2">
          <H3>Forget your password?</H3>
          <Small className="text-gray-800">
            Enter your email address, and we&apos;ll help you in resetting your
            password
          </Small>
        </div>

        <form className="space-y-6">
          <div className="space-y-2 mb-5">
            <label className="text-sm">Email</label>
            <Input
              type="email"
              className="bg-transparent"
              placeholder="Please enter your email"
            />
          </div>

          <Link href={"/auth/verify-code"}>
            <Button className="w-full">Continue</Button>
          </Link>

          <Link
            type="button"
            href={"/auth/login"}
            className="flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
        </form>
      </div>
    </div>
  );
}
