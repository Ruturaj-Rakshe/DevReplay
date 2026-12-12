"use client";

import { useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { NotesFormattingMenu } from "./notes-formatting-menu";
import { readNotes, writeNotes } from "@/lib/session-notes";
import { useRouter } from "next/navigation";
import { SmoothCaretField } from "@/components/ui/skiper-ui/skiper106";
import { Skiper41 } from "@/components/ui/skiper-ui/skiper41";
import { Skiper89 } from "@/components/ui/skiper-ui/skiper89";
import type { EditSessionFormProps } from "@/types/session.types";

export default function EditSessionForm({ session, children }: EditSessionFormProps & { children: ReactNode }) {
    const [saved, setSaved] = useState({
        title: session.title,
        description: session.description,
        status: session.status,
    });
    const [draft, setDraft] = useState(saved);
    const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
    const [saveError, setSaveError] = useState("");
    const router = useRouter();
    const scrollRef = useRef<HTMLDivElement>(null);
    const progressBounds = useRef<HTMLDivElement>(null);
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                link: { openOnClick: false, defaultProtocol: "https" },
            }),
            TextStyle,
            Color,
        ],
        content: readNotes(session.description),
        editorProps: {
            attributes: {
                class: "notes-rich-editor",
                role: "textbox",
                "aria-label": "Session description",
                "aria-multiline": "true",
            },
        },
        onUpdate: ({ editor }) => {
            setDraft((current) => ({ ...current, description: writeNotes(editor.getJSON()) }));
        },
    });

    const changed = draft.title !== saved.title || draft.description !== saved.description || draft.status !== saved.status;

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!changed || saveState === "saving") return;

        const submitted = { ...draft, title: draft.title.trim(), description: draft.description.trim() };
        setSaveError("");
        setSaveState("saving");

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/sessions/${session.id}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(submitted),
                },
            );

            if (!response.ok) {
                setSaveError(`Could not save changes (${response.status}).`);
                setSaveState("idle");
                return;
            }

            setSaved(submitted);
            setDraft((current) => current === draft ? submitted : current);
            setSaveState("saved");
            router.refresh();
        } catch {
            setSaveError("Could not reach the backend.");
            setSaveState("idle");
        }
    }

    return (
        <form className="h-full" onSubmit={handleSubmit}>
            <Skiper41
                backgroundColor="var(--session-paper)"
                scrollRef={scrollRef}
                scrollOverlay={(
                    <div ref={progressBounds} className="pointer-events-none absolute inset-x-4 top-8 bottom-4">
                        <Skiper89
                            container={scrollRef}
                            dragBounds={progressBounds}
                            renderControl={(ring, armDrag, moving) => (
                                <NotesFormattingMenu editor={editor} ring={ring} onMove={armDrag} moving={moving} />
                            )}
                            className="session-scroll-progress pointer-events-auto absolute right-0 bottom-0"
                        />
                    </div>
                )}
                toolbar={(
                    <div className="flex w-full flex-wrap items-center justify-end gap-2 px-4 py-3 sm:px-8">
                        <select
                            aria-label="Session status"
                            value={draft.status}
                            onChange={(event) => {
                                const status = event.target.value;
                                if (status === "completed" || status === "in-progress") {
                                    setDraft((current) => ({ ...current, status }));
                                }
                            }}
                        >
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                        <button type="submit" disabled={!changed || saveState === "saving"}>
                            {saveState === "saving" ? "Saving…" : "Save Changes"}
                        </button>
                        {saveError && <p className="basis-full text-right text-sm" role="alert">{saveError}</p>}
                        <p className="sr-only" role="status">
                            {saveState === "saved" && !changed ? "Changes saved." : ""}
                        </p>
                    </div>
                )}
            >
                <div className="flex min-h-full w-full flex-col px-4 pt-10 pb-10 sm:px-8">
                    <div role="heading" aria-level={1} aria-label={draft.title || "Untitled session"}>
                        <SmoothCaretField>
                            <input
                                type="text"
                                aria-label="Session title"
                                placeholder="Untitled session"
                                value={draft.title}
                                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                                className="w-full px-2 py-2 text-center text-3xl font-bold tracking-tight sm:text-5xl"
                            />
                        </SmoothCaretField>
                    </div>
                    {editor && (
                        <SmoothCaretField className="mt-6 flex grow flex-col">
                            <EditorContent editor={editor} className="flex grow flex-col" />
                        </SmoothCaretField>
                    )}
                    {children && <div className="mx-auto mt-10 w-full max-w-3xl">{children}</div>}
                </div>
            </Skiper41>
        </form>
    );
}
