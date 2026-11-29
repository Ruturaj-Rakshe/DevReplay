import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface User {
  userid: number;
  username: string;
  email: string;
  createdAt: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/me`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const currentUser: User = await response.json();

        setUser(currentUser);
      } catch (error) {
        console.log("Authentication check failed:", error);
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [router]);

  return {user, loading};
}
