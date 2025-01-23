import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { H3, Small } from "@/components/ui/typography";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";

export default function VerifyCode() {
  const { theme } = useTheme();
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-gradient-to-br from-[#e6d9fc] via-[#f5f5ff] to-[#d6e4ff] dark:bg-gradient-to-br dark:from-[#1b102d] dark:via-[#121212] dark:to-[#1a2340]">
      <H3 className="absolute top-7 left-12">IdeaBoxAI</H3>
      <Image
        src={theme === "light" ? "/login-bg-3.png" : "/login-bg-3-dark.png"}
        alt=""
        width={1498}
        height={320}
        className="absolute bottom-0"
      />
      <div className="w-full max-w-md space-y-8 bg-white/90 dark:bg-[#131929] p-8 rounded-xl shadow-[0px_0px_20px_0px_rgba(47,43,76,0.10)] z-10">
        <div className="text-center space-y-2">
          <H3>Check Your Email</H3>
          <Small className="text-gray-800">
            We&apos;ve sent a verification code to your email. Enter the code
            below to reset your password.
          </Small>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm">Code</label>
            <Input
              type="text"
              placeholder="Please enter the code"
              className="bg-transparent"
            />
            <div className="flex gap-2 text-sm text-right ml-auto w-fit">
              <span className="">Didn&apos;t receive it?</span>
              <Button variant="link" className="p-0 h-fit text-foreground">
                Send again
                {/* {timer > 0 ? `(${timer}s)` : ""} */}
              </Button>
            </div>
          </div>

          <div className="flex gap-4">
            <Link href="/auth/forgot-password" className="text-sm w-full">
              <Button variant="ghost" className="text-sm w-full">
                Back
              </Button>
            </Link>
            <Button className="w-full">Continue</Button>
          </div>

          <Button
            variant="ghost"
            className="flex items-center justify-center gap-2 w-full"
          >
            <ArrowLeft className="h-4 w-4" />
            <Link href="/auth/login">Back to Sign In</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
