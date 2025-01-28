import { DarkModeToggle } from "@/components/dark-mode-toggle";
import { Button } from "@/components/ui/button";
import { H1 } from "@/components/ui/typography";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Home() {
  const router = useRouter();

  const handleSignOut = () => {
    // Clear authentication cookie/token
    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    router.push("/auth/login");
  };

  return (
    <>
      <div className="p-12 flex justify-end ">
        <DarkModeToggle />
      </div>
      <div className="flex flex-col items-center justify-center gap-8">
        <H1>IdeaBoxAI</H1>

        <Link href="/auth/login">
          <Button>Login</Button>
        </Link>

        <Link href="/dashboard/agents">
          <Button>Agents page</Button>
        </Link>

        <Link href="/dashboard/agents/Payment-Tracking-Agent/chat">
          <Button>Open Chat</Button>
        </Link>

        <Button onClick={handleSignOut} variant="outline">
          Sign Out
        </Button>
      </div>
    </>
  );
}
