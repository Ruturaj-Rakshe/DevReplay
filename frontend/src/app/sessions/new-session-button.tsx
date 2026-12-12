
"use client";

import { Plus } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { TransitionLink } from "@/components/ui/page-transition";

export function NewSessionButton() {
  return (
    <Magnetic strength={0.25} className="w-fit">
      <TransitionLink
        href="/blogs/new"
        className="session-action-button"
      >
        <Plus size={16} aria-hidden="true" />
        New Blog
      </TransitionLink>
    </Magnetic>
  );
}
