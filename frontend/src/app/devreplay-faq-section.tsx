import { WaveText } from "@/components/arc/wave-text/wave-text";
import {
  BouncyAccordion,
  type BouncyAccordionItem,
} from "@/components/motion/bouncy-accordion";

const questions: BouncyAccordionItem[] = [
  {
    id: "start-recording",
    title: "How do I record a coding session?",
    description:
      "Open the screen recorder and choose Start Recording. Pick the tab, window, or screen you want to share, then allow microphone access if your browser asks.",
  },
  {
    id: "microphone",
    title: "Does DevReplay record my voice?",
    description:
      "Yes. The recorder uses your microphone so you can talk through what you are working on. It captures your screen and microphone audio, without capturing system audio.",
  },
  {
    id: "playback",
    title: "Where can I watch my recording?",
    description:
      "A video player appears below the recorder after you stop. The preview is stored temporarily in your browser, so watch it before leaving the page.",
  },
  {
    id: "session-notes",
    title: "Can I keep notes about a bug or a fix?",
    description:
      "Yes. Give your session a title and describe what went wrong, what you tried, or what fixed it. You can return to your session list and update the notes or status later.",
  },
  {
    id: "stop-sharing",
    title: "What if I click Stop sharing in my browser?",
    description:
      "DevReplay stops the recording too. Once the browser finishes preparing the video, the preview appears below the recorder.",
  },
];

export function DevReplayFaqSection() {
  return (
    <section className="devreplay-faq" aria-labelledby="devreplay-faq-heading">
      <div className="devreplay-faq-copy">
        <h2 id="devreplay-faq-heading" tabIndex={-1}>
          <WaveText text="FAQs" amplitude={0.16} stagger={0.045} color="#8cffad" />
        </h2>
        <p className="devreplay-terminal-note"><span aria-hidden="true">&gt; </span>Help with recording, playback, and session notes.</p>
      </div>
      <BouncyAccordion
        items={questions}
        className="devreplay-faq-accordion"
        classNames={{ title: "whitespace-normal", trigger: "py-3" }}
      />
    </section>
  );
}
