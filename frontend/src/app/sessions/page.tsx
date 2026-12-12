
import {
  CheckCircle2,
  Layers3,
  Video,
  BookOpen,
} from "lucide-react";
import { redirect } from "next/navigation";
import { WaveText } from "@/components/arc/wave-text/wave-text";
import { Magnetic } from "@/components/motion/magnetic";
import { AsciiFluid } from "@/components/ui/ascii-fluid";
import { TransitionLink } from "@/components/ui/page-transition";
import LogoutButton from "@/componentsMade/sessions/LogoutButton";
import { plainNotes } from "@/lib/session-notes";
import { hasSessionCookie, serverApiFetch } from "@/libImade/api";
import type { Session } from "@/types/session.types";
import type { Blog } from "@/types/blog.types";
import { NewSessionButton } from "./new-session-button";
import UnifiedSearch from "@/componentsMade/unifiedSearch/UnifiedSearch";
import "./sessions-dashboard.css";

const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

async function fetchSessions(): Promise<Session[]> {
  const response = await serverApiFetch("/api/sessions");

  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error("Failed to fetch sessions");

  return response.json();
}

async function fetchBlogs(): Promise<Blog[]> {
  const response = await serverApiFetch("/api/blogs");

  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error("Failed to fetch blogs");

  return response.json();
}

export default async function SessionsPage() {
  if (!(await hasSessionCookie())) redirect("/login");

  const [sessions, blogs] = await Promise.all([
    fetchSessions(),
    fetchBlogs(),
  ]);


const visibleSessions = sessions.filter(
    (session) => session.legacyBlogMigratedAt === null
);


  const recordingCards = visibleSessions.map((session) => ({
    id: session.id,
    type: "recording" as const,
    title: session.title,
    description: plainNotes(session.description).slice(0, 1800),
    dateTime: session.createdAt,
    dateLabel: dateFormatter.format(new Date(session.createdAt)),
    completed: session.status === "completed",
    hasRecording: Boolean(session.recordingKey),
  }));

  const blogCards = blogs.map((blog) => ({
    id: blog.id,
    type: "blog" as const,
    title: blog.title,
    description: plainNotes(blog.content).slice(0, 1800),
    dateTime: blog.createdAt,
    dateLabel: dateFormatter.format(new Date(blog.createdAt)),
    completed: false,
    hasRecording: false,
  }));

  const cards = [...recordingCards, ...blogCards].sort(
    (a, b) =>
      new Date(b.dateTime).getTime() -
      new Date(a.dateTime).getTime()
  );

  const completed = visibleSessions.filter(
    (session) => session.status === "completed"
  ).length;

  const metrics = [
    {
      label: "Recordings",
      value: visibleSessions.length,
      Icon: Video,
    },
    {
      label: "Blogs",
      value: blogs.length,
      Icon: BookOpen,
    },
    {
      label: "Completed sessions",
      value: completed,
      Icon: CheckCircle2,
    },
    {
      label: "Total documents",
      value: cards.length,
      Icon: Layers3,
    },
  ];

  return (
    <main className="sessions-dashboard relative isolate">
      <AsciiFluid
        className="fixed -z-10"
        theme="dark"
        charset=" .:-=+*#%@"
        cellSize={14}
        maxRenderPixels={1_000_000}
        maxFps={30}
        force={0.75}
        brush={0.62}
      />

      <header className="session-dashboard-bar">
        <dl
          className="session-dashboard-stats"
          aria-label="Library statistics"
        >
          {metrics.map(({ label, value, Icon }) => (
            <div key={label}>
              <dt>
                <Icon size={16} aria-hidden="true" />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="session-dashboard-actions">
          <NewSessionButton />

          <Magnetic strength={0.25} className="w-fit">
            <TransitionLink
              href="/sessions/new"
              className="session-action-button"
            >
              <Video size={16} aria-hidden="true" />
              Record a video
            </TransitionLink>
          </Magnetic>

          <LogoutButton />
        </div>
      </header>

      <div className="session-dashboard-library">
        <UnifiedSearch cards={cards}>
          <WaveText
            as="h1"
            text="My Developer Library"
            amplitude={0.16}
            color="#34d399"
            className="session-page-heading"
          />
        </UnifiedSearch>
      </div>
    </main>
  );
}
