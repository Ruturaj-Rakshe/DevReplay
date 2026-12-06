import { WaveText } from "@/components/arc/wave-text/wave-text";
import ScreenRecorder from "@/componentsMade/recorder/ScreenRecorder";

export function NewSessionContent({ heading = "h1" }: { heading?: "h1" | "h2" }) {
  return (
    <ScreenRecorder prompt={(
      <WaveText
        as={heading}
        text="Are you ready to start recording?"
        amplitude={0.16}
        stagger={0.04}
        color="#8cffad"
        className="max-w-[28ch] text-3xl font-bold tracking-tight text-balance sm:text-5xl"
        style={{
          textShadow: "0 1px #a3d5b3, 0 2px #70ab84, 0 3px #487657, 0 4px #255034, 0 7px 14px #020604",
        }}
      />
    )} />
  );
}
