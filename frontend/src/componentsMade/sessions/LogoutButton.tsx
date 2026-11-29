"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/motion/button";

export default function LogoutButton() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/logout`,
        { method: "POST", credentials: "include" },
      );

      if (!response.ok && response.status !== 401) {
        throw new Error("Could not log out. Please try again.");
      }

      router.replace("/login");
    } catch {
      setErrorMessage("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <div>
      <Button type="button" onClick={handleLogout} disabled={loggingOut}>
        {loggingOut ? "Logging out…" : "Log out"}
      </Button>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </div>
  );
}