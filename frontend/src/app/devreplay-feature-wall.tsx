import { WaveText } from "@/components/arc/wave-text/wave-text";
import { memo } from "react";
import { TestimonialWall, type Testimonial } from "@/components/testimonial-wall-clean";

const items: Testimonial[] = [
  { kind: "feature", name: "Screen recording", quote: "Capture your screen as you tackle a bug, try an idea, or walk through a solution." },
  { kind: "quote", name: "DevReplay", quote: "Your future self called. They forgot how you fixed it." },
  { kind: "feature", name: "Session library", quote: "Return to past coding sessions and pick up where you left off." },
  { kind: "feature", name: "Instant preview", quote: "Play back your recording right after you stop capturing." },
  { kind: "quote", name: "DevReplay", quote: "Some bugs deserve a sequel. Most deserve a replay." },
  { kind: "feature", name: "Session notes", quote: "Give each session a title and describe the problem or the fix." },
  { kind: "feature", name: "Session status", quote: "Update a session's status as the work moves forward." },
  { kind: "quote", name: "DevReplay", quote: "The fix took five minutes. Finding it was the whole movie." },
  { kind: "feature", name: "Recording timer", quote: "See how long you've been recording without leaving the recorder." },
];

export const DevReplayFeatureWall = memo(function DevReplayFeatureWall({ playing = true }: { playing?: boolean }) {
  return (
    <div className="devreplay-feature-wall" data-theme="dark">
      <p className="devreplay-terminal-note"><span aria-hidden="true">&gt; </span>From capture to playback</p>
      <h2>
        <WaveText text="Build it. Replay it." amplitude={0.16} stagger={0.045} color="#8cffad" />
      </h2>
      <TestimonialWall
        items={items}
        playing={playing}
        label="DevReplay features and quotes"
        className="devreplay-feature-wall-cards"
        speed={12}
      />
    </div>
  );
});
