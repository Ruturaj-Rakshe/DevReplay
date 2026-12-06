"use client";

import { Plus, X } from "lucide-react";
import { useRef } from "react";
import { WaveText } from "@/components/arc/wave-text/wave-text";
import { MagneticButton } from "@/components/motion/button/magnetic";
import { BentoCard } from "@/components/watermelon/bento-01/grid";
import CreateSessionForm from "@/componentsMade/sessions/createSessionForm";

export function NewSessionTile() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <BentoCard className="session-tile session-action-tile bg-card">
      <WaveText as="h2" text="Write a Blog" amplitude={0.16} color="#34d399" className="session-tile-heading" />
      <p className="session-action-description">Save a debugging note or write up a fix.</p>
      <MagneticButton
        type="button"
        aria-haspopup="dialog"
        strength={0.55}
        size="sm"
        magneticClassName="w-fit"
        className="session-action-button"
        onClick={() => dialog.current?.showModal()}
      >
        <Plus size={16} aria-hidden="true" />
        Create session
      </MagneticButton>
      <dialog ref={dialog} aria-labelledby="create-session-title" className="session-editor">
        <MagneticButton
          type="button"
          aria-label="Close new session"
          size="icon"
          variant="ghost"
          magneticClassName="session-editor-close-position"
          className="session-editor-close"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </MagneticButton>
        <CreateSessionForm onCreated={() => dialog.current?.close()} />
      </dialog>
    </BentoCard>
  );
}
