"use client";

import { Button } from "@/components/ui/button";
import CubesBgComponent from "@/components/ui/cubes-bg-component";
import { Input } from "@/components/ui/input";
import { H3, Small } from "@/components/ui/typography";
import { useGetSSORedirectUrl, useLogin } from "@/hooks/data-fetching/useAuth";
import { toast } from "@/hooks/use-toast";
import Cookies from "js-cookie";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [ssoLoading, setSsoLoading] = useState<"google" | "microsoft" | null>(null);

  const { mutate: login, isPending } = useLogin();
  const getSSOUrl = useGetSSORedirectUrl();
  const router = useRouter();
  const handleSSOLogin = (provider: "google" | "microsoft") => {
    setSsoLoading(provider);
  };

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const username = formData.get("email") as string;
    const password = formData.get("password") as string;
    login(
      { username, password },
      {
        onSuccess: (response) => {
          Cookies.set("auth_token", response.data.token, {
            expires: 7,
            secure: true,
            sameSite: "strict"
          });

          router.push(`/`);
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
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-gradient-to-br from-[#e6d9fc] via-[#f5f5ff] to-[#d6e4ff] dark:bg-gradient-to-br dark:from-[#1b102d] dark:via-[#121212] dark:to-[#1a2340]">
      <CubesBgComponent />
      <div className="w-full max-w-md space-y-8 bg-white/90 dark:bg-[#131929] p-8 rounded-xl shadow-[0px_0px_20px_0px_rgba(47,43,76,0.10)] z-10">
        <div className="text-center space-y-2">
          <H3>IdeaBoxAI</H3>
          <Small className="text-gray-800">Login or register with your email</Small>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm">Email</label>
            <Input type="email" placeholder="Please enter your email" className="bg-transparent" name="email" />
          </div>

          <div className="space-y-2">
            <label className="text-sm">Password</label>
            <div className="relative">
              <Input type={showPassword ? "text" : "password"} placeholder="Please enter your password" className="bg-transparent" name="password" />
              <Button
                variant="link"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
              >
                {showPassword ? (
                  <EyeIcon className="h-5 w-5 text-black dark:text-white" />
                ) : (
                  <EyeOffIcon className="h-5 w-5 text-black dark:text-white" />
                )}
              </Button>
            </div>
          </div>

          <div className="text-right">
            <button type="button" className="text-sm">
              <Link className="hover:underline" href="/auth/forgot-password">
                Forget Password?
              </Link>
            </button>
          </div>

          <Button className="w-full" type="submit" isLoading={isPending}>
            Sign In
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white/90 dark:bg-[#131929] px-2 text-gray-500 dark:text-gray-600">Or</span>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <Link href={getSSOUrl("google")} onClick={() => handleSSOLogin("google")}>
              <Button variant="outline" type="button" className="rounded-full w-9 h-9 p-0" disabled={ssoLoading === "google"}>
                <Image src="/google.svg" alt="Google" width={6} height={6} className="w-5" />
              </Button>
            </Link>
            <Link href={getSSOUrl("microsoft")} onClick={() => handleSSOLogin("microsoft")}>
              <Button variant="outline" type="button" className="rounded-full w-9 h-9 p-0" disabled={ssoLoading === "microsoft"}>
                <Image src="/microsoft.svg" alt="Microsoft" width={6} height={6} className="w-5" />
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
