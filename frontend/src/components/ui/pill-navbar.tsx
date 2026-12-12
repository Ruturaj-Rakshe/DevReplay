"use client";

import { useLenis } from "lenis/react";
import { TransitionLink as Link, useAnimatedNavigation } from "@/components/ui/page-transition";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MagneticButton } from "@/components/motion/button/magnetic";
import { inLayerAbove, openLayer, ownsEscape } from "@/lib/layers";
import "./pill-navbar.css";

const landingLinks = [
  { label: "Home", href: "/#home" },
  { label: "Laptop showcase", href: "/#laptop-showcase" },
  { label: "Features", href: "/#features" },
  { label: "Blogs", href: "/#devreplay-blog-heading" },
  { label: "FAQs", href: "/#devreplay-faq-heading" },
  { label: "Footer", href: "/#footer" },
];
const accountLinks = [
  { label: "Log in", href: "/login" },
  { label: "Sign up", href: "/signup" },
];
const sessionLinks = [
  { label: "My sessions", href: "/sessions" },
  { label: "Record a session", href: "/sessions/new" },
];

const clock = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const themeKey = "pill-nav-theme";
type Theme = "light" | "dark";
type SessionStatus = "guest" | "authenticated" | "unavailable";

export function PillNavbar() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/signup") {
    return null;
  }

  return <PillNavbarContent />;
}

function PillNavbarContent() {
  const pathname = usePathname();
  const lenis = useLenis();
  const navigate = useAnimatedNavigation();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const panelId = useId();
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const [time, setTime] = useState("");
  const [session, setSession] = useState<{ pathname: string; status: SessionStatus }>();
  const status = session?.pathname === pathname ? session.status : undefined;

  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(themeKey); } catch { /* Storage is optional. */ }
    const initial = saved === "light" || saved === "dark"
      ? saved
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(initial);
  }, []);

  function applyTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    document.documentElement.classList.toggle("dark", next === "dark");
    setTheme(next);
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(themeKey, next); } catch { /* Storage is optional. */ }
  }

  useEffect(() => {
    if (isAuthPage) return;

    let controller: AbortController | undefined;
    const verifySession = async () => {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      let result: SessionStatus = "unavailable";
      try {
        const response = await fetch("/api/navigation-session", {
          cache: "no-store",
          signal: current.signal,
        });
        if (response.ok) {
          const data: { authenticated: boolean } = await response.json();
          result = data.authenticated ? "authenticated" : "guest";
        }
      } catch { /* Leave navigation unavailable if the session could not be verified. */ }
      if (!current.signal.aborted) setSession({ pathname, status: result });
    };

    void verifySession();
    window.addEventListener("focus", verifySession);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", verifySession);
    };
  }, [isAuthPage, pathname]);

  useEffect(() => {
    if (!open || isAuthPage) return;
    const layer = { contains: (target: Node) => nav.current?.contains(target) ?? false };
    const unregister = openLayer(layer);

    function onOutside(event: PointerEvent) {
      if (event.target instanceof Node && !layer.contains(event.target) && !inLayerAbove(layer, event.target)) {
        setOpen(false);
      }
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && ownsEscape(layer, event)) {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      unregister();
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [isAuthPage, open]);

  function scrollToSection(href: string, preventNavigation: () => void) {
    if (pathname !== "/" || !href.startsWith("/#")) return;
    const hash = href.slice(1);
    const section = document.getElementById(hash.slice(1));
    if (!section) return;

    preventNavigation();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    section.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis) lenis.scrollTo(section, { immediate: reduce });
    else section.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  }

  if (isAuthPage) return null;

  const links = status === "authenticated" ? sessionLinks : status === "guest" ? landingLinks : [];

  return (
    <>
      <nav ref={nav} aria-label="Main navigation" className="pill-navbar" data-open={open}>
        <div className="pill-navbar-controls">
          <button
            type="button"
            className="pill-navbar-menu"
            ref={trigger}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <span className="pill-navbar-burger" aria-hidden="true"><i /><i /></span>
            <span className="pill-navbar-labels" aria-hidden="true"><span>Menu</span><span>Close</span></span>
          </button>
          <div className="pill-navbar-tools">
            <button
              type="button"
              className="pill-navbar-theme"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              <svg className="pill-navbar-sun" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
              </svg>
              <svg className="pill-navbar-moon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z" />
              </svg>
            </button>
            <time dateTime={time || undefined} className="pill-navbar-time">{time}</time>
          </div>
        </div>
        <div id={panelId} className="pill-navbar-panel" inert={!open} aria-hidden={!open}>
          <div className="pill-navbar-inner">
            {links.length > 0 && (
              <div>
                <p>Menu</p>
                {links.map(({ href, label }) => (
                  <Link key={href} href={href} prefetch={false}
                    onNavigate={(event) => {
                      setOpen(false);
                      scrollToSection(href, () => event.preventDefault());
                    }}
                    aria-current={href === pathname ? "page" : undefined}
                    className="pill-navbar-link">
                    {label}
                  </Link>
                ))}
              </div>
            )}
            {status === "guest" && (
              <div className="pill-navbar-account">
                <p>Account</p>
                {accountLinks.map(({ href, label }) => (
                  <Link key={href} href={href} prefetch={false}
                    onNavigate={(event) => {
                      setOpen(false);
                      scrollToSection(href, () => event.preventDefault());
                    }}
                    aria-current={href === pathname ? "page" : undefined}
                    className="pill-navbar-link">
                    {label}
                  </Link>
                ))}
              </div>
            )}
            {links.length === 0 && (
              <p role="status">{status === "unavailable" ? "Navigation is temporarily unavailable." : "Checking session…"}</p>
            )}
          </div>
        </div>
      </nav>
      {pathname === "/" && status === "guest" && (
        <div className="hero-auth-actions" role="group" aria-label="DevReplay account">
          <MagneticButton
            size="sm"
            variant="outline"
            className="hero-auth-login"
            onClick={() => { setOpen(false); navigate("/login"); }}
          >
            Login
          </MagneticButton>
          <MagneticButton
            size="sm"
            className="hero-auth-signup"
            onClick={() => { setOpen(false); navigate("/signup"); }}
          >
            Signup
          </MagneticButton>
        </div>
      )}
    </>
  );
}
