import { redirect } from "next/navigation";
import { AsciiFluid } from "@/components/ui/ascii-fluid";
import { hasActiveSession } from "@/libImade/api";
import { NewSessionContent } from "./new-session-content";
import "./recording-page.css";

export default async function NewSessionPage() {
  if (!(await hasActiveSession())) redirect("/login");

  return (
    <main className="recording-page relative isolate grid place-items-center bg-[#020604] px-4 text-emerald-50">
      <AsciiFluid
        className="fixed -z-10 bg-[#020604]"
        charset=" .:-=+*#%@"
        theme="dark"
        backgroundColor="#020604"
        color="#39ff70"
        cellSize={14}
        maxRenderPixels={1_000_000}
        maxFps={30}
        force={0.75}
        brush={0.62}
      />
      <NewSessionContent />
    </main>
  );
}
