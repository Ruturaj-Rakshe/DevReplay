import { BookOpen, CheckCircle2, Clock3, Layers3, Video } from "lucide-react";
import { TransitionLink as Link } from "@/components/ui/page-transition";
import { redirect } from "next/navigation";
import { Skiper52 } from "@/components/ui/skiper-ui/skiper52";
import { Magnetic } from "@/components/motion/magnetic";
import { BentoCard, BentoGrid } from "@/components/watermelon/bento-01/grid";
import { WaveText } from "@/components/arc/wave-text/wave-text";
import LogoutButton from "@/componentsMade/sessions/LogoutButton";
import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import type { Session } from "@/types/session.types";
import { NewSessionTile } from "./new-session-tile";
import "./sessions-dashboard.css";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

async function fetchSessions(): Promise<Session[]> {
  const response = await serverApiFetch("/api/sessions");
  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error("Failed to fetch sessions");
  return response.json();
}

export default async function SessionsPage() {
  if (!(await hasSessionCookie())) redirect("/login");
  const sessions = await fetchSessions();
  const completed = sessions.filter(({ status }) => status === "completed").length;
  const metrics = [
    { label: "Total sessions", value: sessions.length, Icon: Layers3 },
    { label: "In progress", value: sessions.length - completed, Icon: Clock3 },
    { label: "Completed", value: completed, Icon: CheckCircle2 },
  ];

  return (
    <main className="sessions-dashboard bg-background text-foreground">
      <BentoGrid className="sessions-bento">
        <BentoCard className="session-tile session-banner bg-emerald-50 dark:bg-emerald-950/45">
          <div className="session-banner-row">
            <div>
              <WaveText as="h1" text="My Coding Sessions" amplitude={0.16} color="#34d399" className="session-tile-heading session-page-heading" />
              <p className="session-banner-description">
                Keep your coding notes and screen recording tools in one place.
              </p>
            </div>
            <LogoutButton />
          </div>
        </BentoCard>

        {metrics.map(({ label, value, Icon }) => (
          <BentoCard key={label} className="session-tile session-metric bg-card">
            <div className="flex items-center justify-between gap-3">
              <WaveText as="h2" text={label} amplitude={0.15} color="#34d399" className="session-tile-heading session-metric-heading" />
              <Icon size={20} className="text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            </div>
            <p className="session-count tabular-nums">{value}</p>
          </BentoCard>
        ))}

        <BentoCard className="session-tile session-library bg-card">
          <div className="flex items-center gap-3">
            <BookOpen size={21} className="text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <WaveText as="h2" text="Session library" amplitude={0.16} color="#34d399" className="session-tile-heading" />
          </div>
          {sessions.length === 0 ? (
            <p className="session-library-empty rounded-xl border border-dashed border-border text-muted-foreground">
              Your session notes will appear here. Create a session to get started.
            </p>
          ) : (
            <Skiper52
              className="session-library-list"
              items={sessions.map((session) => ({
                id: session.id,
                href: `/sessions/${session.id}`,
                title: session.title,
                description: session.description,
                dateTime: session.createdAt,
                dateLabel: dateFormatter.format(new Date(session.createdAt)),
                status: session.status === "completed" ? "Completed" : "In progress",
              }))}
            />
          )}
        </BentoCard>

        <div className="session-action-tiles">
          <NewSessionTile />
          <BentoCard className="session-tile session-action-tile bg-emerald-50 dark:bg-emerald-950/45">
            <div className="flex items-center gap-3">
              <Video size={21} className="text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              <WaveText as="h2" text="Screen recorder" amplitude={0.16} color="#34d399" className="session-tile-heading" />
            </div>
            <p className="session-action-description">
              Capture your screen with microphone audio, then watch the recording in your browser.
            </p>
            <Magnetic strength={0.25} className="w-fit">
              <Link href="/sessions/new" className="session-action-button">
                Record a session
              </Link>
            </Magnetic>
          </BentoCard>
        </div>
      </BentoGrid>
    </main>
  );
}
