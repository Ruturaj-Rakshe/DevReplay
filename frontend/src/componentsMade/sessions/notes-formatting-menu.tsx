"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import { Liquid } from "liquid-gooey";
import { Bold, Heading2, Heading3, Italic, Link2, List, RemoveFormatting } from "lucide-react";

const colors = [
  { name: "Green", value: "#54b981" },
  { name: "Blue", value: "#659eea" },
  { name: "Purple", value: "#b28ae5" },
  { name: "Red", value: "#ea8085" },
  { name: "Gold", value: "#d5a643" },
];

export function NotesFormattingMenu({
  editor, ring, onMove, moving,
}: {
  editor: Editor | null;
  ring: ReactNode;
  onMove: () => void;
  moving: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [editingLink, setEditingLink] = useState(false);
  const [url, setUrl] = useState("");
  const [linkError, setLinkError] = useState("");

  function placeMenu() {
    if (!trigger.current || !panel.current) return;
    const anchor = trigger.current.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = panel.current;
    const left = Math.max(12, Math.min(anchor.right - width, window.innerWidth - width - 12));
    const top = anchor.top >= height + 20
      ? anchor.top - height - 8
      : Math.min(anchor.bottom + 8, Math.max(12, window.innerHeight - height - 12));
    setPosition({ x: left - anchor.left, y: top - anchor.top });
  }

  useEffect(() => {
    if (!open) return;

    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }

    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", placeMenu);
    const observer = new ResizeObserver(placeMenu);
    if (panel.current) observer.observe(panel.current);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", placeMenu);
      observer.disconnect();
    };
  }, [open]);

  function applyLink() {
    if (!editor) return;
    let href: string;
    try {
      const input = url.trim();
      const target = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`);
      if (!["http:", "https:", "mailto:"].includes(target.protocol)) throw new Error();
      href = target.href;
    } catch {
      setLinkError("Enter a valid web or email link.");
      return;
    }

    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !editor.isActive("link")) {
      const { from } = editor.state.selection;
      chain.insertContent({ type: "text", text: href }).setTextSelection({ from, to: from + href.length });
    }
    chain.extendMarkRange("link").setLink({ href }).run();
    setEditingLink(false);
  }

  const actions = [
    { label: "Bold", Icon: Bold, run: () => editor?.chain().focus().toggleBold().run() },
    { label: "Italic", Icon: Italic, run: () => editor?.chain().focus().toggleItalic().run() },
    { label: "Heading", Icon: Heading2, run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Subheading", Icon: Heading3, run: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Bulleted list", Icon: List, run: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "Clear formatting", Icon: RemoveFormatting, run: () => editor?.chain().focus().unsetAllMarks().clearNodes().run() },
  ];

  return (
    <div ref={root} className="size-12">
      <Liquid fill="#25312a" blur={7} filterPadding={280} shadow="0 4px 14px rgba(0,0,0,.2)">
        <Liquid.Item radius={16}>
          <button
            ref={trigger}
            type="button"
            className="notes-format-trigger"
            aria-label={moving ? "Drag to move scroll progress" : "Open note formatting"}
            aria-expanded={open}
            aria-controls={id}
            title="Click to format. Double-click, then drag to move."
            onClick={(event) => {
              if (event.detail > 1 || moving) return;
              placeMenu();
              setOpen(!open);
              setEditingLink(false);
            }}
            onDoubleClick={() => { setOpen(false); onMove(); }}
          >
            {ring}
          </button>
        </Liquid.Item>
        <Liquid.Item
          x={open ? position.x : 0}
          y={open ? position.y : 0}
          scale={open ? 1 : 0.18}
          transition="smooth"
          radius={14}
          className="absolute top-0 left-0"
          style={{ pointerEvents: open ? "auto" : "none" }}
        >
          <div
            id={id}
            ref={panel}
            role="group"
            aria-label="Note formatting"
            inert={!open}
            className="notes-format-panel"
            style={{ opacity: open ? 1 : 0 }}
          >
            <div className="flex flex-wrap gap-1">
              {actions.map(({ label, Icon, run }) => (
                <button key={label} type="button" title={label} aria-label={label} disabled={!editor}
                  onMouseDown={(event) => event.preventDefault()} onClick={run}>
                  <Icon size={17} />
                </button>
              ))}
              <button type="button" aria-label="Hyperlink" title="Hyperlink" disabled={!editor}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setUrl(editor?.getAttributes("link").href ?? "");
                  setLinkError("");
                  setEditingLink(!editingLink);
                }}>
                <Link2 size={17} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Text color">
              {colors.map(({ name, value }) => (
                <button key={name} type="button" aria-label={`${name} text`} title={`${name} text`} disabled={!editor}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => editor?.chain().focus().setColor(value).run()}>
                  <span className="block size-4 rounded-full" style={{ background: value }} />
                </button>
              ))}
              <button type="button" aria-label="Default text color" title="Default text color" disabled={!editor}
                onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().unsetColor().run()}>
                <span className="text-xs">Aa</span>
              </button>
            </div>
            {editingLink && (
              <div className="mt-2">
                <input
                  aria-label="Link address"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(event) => { setUrl(event.target.value); setLinkError(""); }}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    applyLink();
                  }}
                />
                <div className="mt-1 flex gap-2">
                  <button type="button" onClick={applyLink}>Apply link</button>
                  <button type="button" onClick={() => {
                    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
                    setEditingLink(false);
                  }}>Remove link</button>
                </div>
                {linkError && <p className="mt-1 text-xs" role="alert">{linkError}</p>}
              </div>
            )}
          </div>
        </Liquid.Item>
      </Liquid>
    </div>
  );
}
