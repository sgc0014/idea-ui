"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Base } from "@/components/ui/typography";
import { useGetSSORedirectUrl, useLogin } from "@/hooks/data-fetching/useAuth";
import { toast } from "@/hooks/use-toast";
import Cookies from "js-cookie";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useState } from "react";
import MainWrapper from "@/components/ui/auth/main-wrapper";
import EyePasswordComponent from "@/components/ui/eyePasswordComponent";
import LoginPageLogoDark from "../../../../public/images/loginPageLogoDark";
import LoginPageLogoLight from "../../../../public/images/loginPageLogoLight";
import { useTheme } from "next-themes";
import { Label } from "@/components/ui/label";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [ssoLoading, setSsoLoading] = useState<"google" | "microsoft" | null>(null);

  const { mutate: login, isPending } = useLogin();
  const getSSOUrl = useGetSSORedirectUrl();
  const router = useRouter();
  const { theme } = useTheme();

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
    <MainWrapper hasLogo={false}>
      <div className="flex flex-col items-center text-center space-y-2">
        {theme === "light"
          ?(<LoginPageLogoLight/>)
          :(<LoginPageLogoDark/>)
        }
        <Base className="text-gray-400 dark:text-gray-700">Login or register with your email</Base>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" placeholder="Please enter your email" name="email" className="bg-background-second"/>
        </div>

        <div className="space-y-2">
          <Label>Password</Label>
          <div className="relative">
            <Input type={showPassword ? "text" : "password"} placeholder="Please enter your password" className="bg-background-second" name="password" />
            <EyePasswordComponent showPassword={showPassword} clickHandler={() => setShowPassword(!showPassword)} />
          </div>
        </div>

        <div className="text-right">
          <button type="button" className="text-sm text-text">
            <Link className="hover:underline" href="/auth/forgot-password">
              Forget Password?
            </Link>
          </button>
        </div>

        <Button variant="gradient" className="w-full" type="submit" isLoading={isPending}>
          Sign In
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background-second dark:bg-background-first px-6 text-gray-400">Or</span>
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
    </MainWrapper>
  );
}
