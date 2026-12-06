"use client";

import { useState } from "react";
import { useAnimatedNavigation } from "@/components/ui/page-transition";
import { MagneticButton } from "@/components/motion/button/magnetic";

export default function LogoutButton() {
  const navigate = useAnimatedNavigation();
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

      navigate("/", { replace: true });
    } catch {
      setErrorMessage("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <div>
      <MagneticButton strength={0.55} size="sm" type="button" onClick={handleLogout} disabled={loggingOut}>
        {loggingOut ? "Logging out…" : "Log out"}
      </MagneticButton>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </div>
  );
}