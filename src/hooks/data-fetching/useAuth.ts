import { post } from "@/lib/http-client";
import { useMutation } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useRouter, useSearchParams } from "next/navigation";

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

interface LoginData {
  username: string;
  password: string;
}

interface OAuthCallbackData {
  authCode: string;
  redirectUri: string;
  //   realm: string;
}

export const useLogin = () => {
  const router = useRouter();
  return useMutation<LoginResponse, Error, LoginData>({
    mutationFn: (data) => post("/auth/login", data),
    onSuccess: (response) => {
      Cookies.set("auth_token", response.token, {
        expires: 7,
        secure: true,
        sameSite: "strict"
      });
      router.push("/");
    }
  });
};

export const useSSOCallback = () => {
  const router = useRouter();
  return useMutation<LoginResponse, Error, OAuthCallbackData>({
    mutationFn: (data) => post("/auth/callback", data),
    onSuccess: (response) => {
      Cookies.set("auth_token", response.token, {
        expires: 7,
        secure: true,
        sameSite: "strict"
      });
      router.push("/");
    }
  });
};

export function useGetSSORedirectUrl() {
  const searchParams = useSearchParams();

  const getSSOUrl = (provider: string) => {
    const realms = searchParams.get("realms") || "ideaboxai";
    const iamUrl = process.env.NEXT_PUBLIC_IAM_URL || "https://iam.ideaboxai.com";
    const baseUrl = `${iamUrl}/realms/${realms}/protocol/openid-connect/auth`;

    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_CLIENT_ID || "ideaboxai-serverless-apis",
      response_type: "code",
      redirect_uri: process.env.NEXT_PUBLIC_SSO_REDIRECT_URI || "http://localhost:3000/auth/sso"
    });

    if (provider === "google") {
      params.append("kc_idp_hint", "google");
      return `${baseUrl}?${params.toString()}`;
    } else if (provider === "microsoft") {
      params.append("kc_idp_hint", "microsoft");
      return `${baseUrl}?${params.toString()}`;
    }

    return "";
  };

  return getSSOUrl;
}
