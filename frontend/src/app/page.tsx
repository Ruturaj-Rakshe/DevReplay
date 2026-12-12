import type { Metadata } from "next";
import { AsciiFluid } from "@/components/ui/ascii-fluid";
import AsciiFooter from "@/components/ui/ascii-footer";
import { Skiper39 } from "@/components/ui/skiper-ui/skiper39";

import { DevReplayBlogSection } from "./devreplay-blog-section";
import { DevReplayFaqSection } from "./devreplay-faq-section";
import { LaptopShowcase, LaptopShowcaseLink } from "./laptop-showcase";
import "./landing.css";

export const metadata: Metadata = {
  title: "DevReplay",
  description: "Record your coding sessions, save your solutions, and revisit what you learned.",
};

export default function Home() {
  return (
    <div className="devreplay-landing">
      <AsciiFluid
        className="devreplay-landing-fluid fixed"
        charset=" .:-=+*#%@"
        theme="dark"
        backgroundColor="#020604"
        color="#39ff70"
        cellSize={11}
        maxRenderPixels={1_000_000}
        maxFps={30}
        force={0.75}
        brush={0.62}
      />

      <main>
        <section id="home" tabIndex={-1} className="devreplay-hero">
          <Skiper39 className="devreplay-hero-crowd" />
          <LaptopShowcaseLink />
          <div className="devreplay-hero-copy">
            <h1 className="devreplay-title">DevReplay</h1>
            <p className="devreplay-hero-terminal">
              <span aria-hidden="true">&gt;</span>
              <span className="devreplay-hero-typing">Record. Search. Replay.</span>
              <span className="devreplay-hero-caret" aria-hidden="true" />
            </p>
            <p className="devreplay-hero-description">
              Record your coding sessions and jump back to the moment a fix worked.
            </p>
          </div>
        </section>
        <LaptopShowcase />
        <DevReplayBlogSection />
        <DevReplayFaqSection />
      </main>
      <div id="footer" tabIndex={-1}>
        <AsciiFooter
          brand="DevReplay"
          tagline="Record your coding sessions and revisit the fixes that worked."
          columns={[
            { title: "Explore", links: [
              { label: "Blogs", href: "#devreplay-blog-heading" },
              { label: "FAQs", href: "#devreplay-faq-heading" },
            ] },
            { title: "Account", links: [
              { label: "Log in", href: "/login" },
              { label: "Sign up", href: "/signup" },
            ] },
          ]}
          socials={[]}
          copyright="Â© DevReplay"
          backdrop={false}
          autoplay={false}
          defaultTheme="dark"
          className="devreplay-footer"
          colors={{
            bgDark: "#07110b",
            inkDark: "#baffc8",
            mutedDark: "#a9c8b1",
            lineDark: "#234331",
            pillDark: "#152c1e",
            knobDark: "#244332",
            iconDark: "#baffc8",
            accent: "#39ff70",
          }}
        />
      </div>
    </div>
  );
}
