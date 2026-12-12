
"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useSearchParams } from "next/navigation";
import { findBlogBlockPosition } from "@/libImade/findBlogBlock";
import { useRouter } from "next/navigation";
import { useAnimatedNavigation } from "@/components/ui/page-transition";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, TextStyle } from "@tiptap/extension-text-style";

import { Skiper41 } from "@/components/ui/skiper-ui/skiper41";
import { Skiper89 } from "@/components/ui/skiper-ui/skiper89";
import { NotesFormattingMenu } from "@/componentsMade/sessions/notes-formatting-menu";
import { SmoothCaretField } from "@/components/ui/skiper-ui/skiper106";

import {
    createBlog,
    updateBlog,
    deleteBlog
} from "@/libImade/blogs";

import { readNotes, writeNotes } from "@/lib/session-notes";
import type { Blog } from "@/types/blog.types";

export default function BlogEditor({ blog }: { blog?: Blog }) {
    const router = useRouter();
    const navigate = useAnimatedNavigation();
    const searchParams = useSearchParams();
    const targetBlock = searchParams.get("block");
    const scrollRef = useRef<HTMLDivElement>(null);
    const progressBounds = useRef<HTMLDivElement>(null);
    const savingRef = useRef(false);

    // Existing blog ID, or null when creating a new blog.
    const [currentBlogId, setCurrentBlogId] = useState<number | null>(
        blog?.id ?? null
    );

    const [title, setTitle] = useState(blog?.title ?? "");
    const [content, setContent] = useState(blog?.content ?? "");

    // Last successfully saved values.
    const [saved, setSaved] = useState({
        title: blog?.title ?? "",
        content: blog?.content ?? "",
    });

    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState("");

    const [saveState, setSaveState] = useState<
        "idle" | "saved"
    >("idle");

    const editor = useEditor({
        immediatelyRender: false,

        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                link: {
                    openOnClick: false,
                    defaultProtocol: "https",
                },
            }),
            TextStyle,
            Color,
        ],

        content: blog ? readNotes(blog.content) : "",

        editorProps: {
            attributes: {
                class: "notes-rich-editor min-h-64 outline-none",
                role: "textbox",
                "aria-label": "Blog content",
                "aria-multiline": "true",
            },
        },

        onUpdate: ({ editor }) => {
            setContent(writeNotes(editor.getJSON()));
            setSaveState("idle");
        },
    });


    useEffect(() => {
        if (!editor || !blog || !targetBlock) {
            return;
        }

        // Find the matching paragraph's ProseMirror position.
        const position = findBlogBlockPosition(
            editor.state.doc,
            targetBlock
        );

        if (position === null) {
            return;
        }

        // Find its actual HTML element.
        const nodeDOM = editor.view.nodeDOM(position);

        const element =
            nodeDOM instanceof HTMLElement
                ? nodeDOM
                : nodeDOM?.parentElement;

        if (!element) {
            return;
        }

        // Scroll the matching paragraph into view.
        element.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        // Briefly highlight the matching paragraph.
        element.classList.add("blog-search-highlight");

        const timeout = window.setTimeout(() => {
            element.classList.remove("blog-search-highlight");
        }, 2500);

        return () => {
            window.clearTimeout(timeout);
            element.classList.remove("blog-search-highlight");
        };
    }, [editor, blog?.id, targetBlock]);


    // Has the user made changes since the last successful save?
    const hasChanges =
        title !== saved.title ||
        content !== saved.content;

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        // Prevent concurrent save requests.
        if (!editor || savingRef.current || isDeleting) {
            return;
        }

        const submitted = {
            title: title.trim(),
            content: writeNotes(editor.getJSON()),
        };

        // Validate the actual editor text.
        if (!submitted.title || !editor.getText().trim()) {
            setError("Title and content are required");
            return;
        }

        // Don't send unnecessary updates.
        if (
            currentBlogId !== null &&
            submitted.title === saved.title &&
            submitted.content === saved.content
        ) {
            return;
        }

        savingRef.current = true;
        setIsSaving(true);
        setError("");
        setSaveState("idle");

        try {
            if (currentBlogId !== null) {
                // Update the existing blog.
                await updateBlog(
                    currentBlogId,
                    submitted.title,
                    submitted.content
                );

                setSaved(submitted);
                setSaveState("saved");

            } else {
                // Create a new blog.
                const newBlog = await createBlog(
                    submitted.title,
                    submitted.content
                );

                // Save its ID so another submit updates,
                // rather than creating a duplicate blog.
                setCurrentBlogId(newBlog.id);

                setSaved(submitted);
                setSaveState("saved");

                // Navigate to the saved document.
                navigate(`/blogs/${newBlog.id}`, { replace: true });
            }

        } catch (error) {
            console.error("Blog save failed:", error);

            setError(
                "Failed to save blog. Please try again."
            );

        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (
            currentBlogId === null ||
            isDeleting ||
            savingRef.current
        ) {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${title}"?`
        );

        if (!confirmed) return;

        savingRef.current = true;
        setIsDeleting(true);
        setError("");

        try {
            await deleteBlog(currentBlogId);

            navigate("/sessions", { replace: true });
            router.refresh();

        } catch (error) {
            console.error("Blog deletion failed:", error);

            setError(
                "Failed to delete blog. Please try again."
            );

        } finally {
            savingRef.current = false;
            setIsDeleting(false);
        }
    }

    return (
        <form
            id="blog-editor-form"
            onSubmit={handleSubmit}
            className="h-full"
        >
            <Skiper41
                backgroundColor="var(--session-paper)"
                scrollRef={scrollRef}

                scrollOverlay={
                    <div
                        ref={progressBounds}
                        className="pointer-events-none absolute inset-x-4 top-8 bottom-4"
                    >
                        <Skiper89
                            container={scrollRef}
                            dragBounds={progressBounds}
                            renderControl={(ring, armDrag, moving) => (
                                <NotesFormattingMenu
                                    editor={editor}
                                    ring={ring}
                                    onMove={armDrag}
                                    moving={moving}
                                />
                            )}
                            className="session-scroll-progress pointer-events-auto absolute right-0 bottom-0"
                        />
                    </div>
                }

                toolbar={
                    <div className="flex w-full flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-8">

                        {/* Save status */}
                        <span
                            role="status"
                            className="text-sm text-muted-foreground"
                        >
                            {isSaving
                                ? "Saving..."
                                : saveState === "saved" && !hasChanges
                                    ? "All changes saved"
                                    : currentBlogId !== null && hasChanges
                                        ? "Unsaved changes"
                                        : ""}
                        </span>

                        {/* Save button */}
                        <button
                            type="submit"
                            form="blog-editor-form"
                            disabled={
                                isSaving ||
                                isDeleting ||
                                !editor ||
                                (
                                    currentBlogId !== null &&
                                    !hasChanges
                                )
                            }
                            className="rounded-lg bg-emerald-800 px-4 py-2 text-white disabled:opacity-50"
                        >
                            {isSaving
                                ? "Saving..."
                                : currentBlogId !== null
                                    ? "Save Changes"
                                    : "Create Blog"}
                        </button>

                        {/* Delete button */}
                        {blog && currentBlogId !== null && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={isDeleting || isSaving}
                                className="rounded-lg border border-red-500 px-4 py-2 text-red-500 disabled:opacity-50"
                            >
                                {isDeleting
                                    ? "Deleting..."
                                    : "Delete Blog"}
                            </button>
                        )}

                        {error && (
                            <p
                                role="alert"
                                className="basis-full text-right text-sm text-red-500"
                            >
                                {error}
                            </p>
                        )}
                    </div>
                }
            >
                <div className="flex min-h-full w-full flex-col px-4 pt-10 pb-10 sm:px-8">

                    {/* Blog title */}
                    <SmoothCaretField>
                        <input
                            type="text"
                            value={title}
                            onChange={(event) => {
                                setTitle(event.target.value);
                                setSaveState("idle");
                            }}
                            placeholder="Untitled"
                            aria-label="Blog title"
                            maxLength={200}
                            className="w-full px-2 py-2 text-center text-3xl font-bold sm:text-5xl"
                        />
                    </SmoothCaretField>

                    {/* Rich-text editor */}
                    {editor && (
                        <SmoothCaretField className="mt-6 flex grow flex-col">
                            <EditorContent
                                editor={editor}
                                className="flex grow flex-col"
                            />
                        </SmoothCaretField>
                    )}

                </div>
            </Skiper41>
        </form>
    );
}
