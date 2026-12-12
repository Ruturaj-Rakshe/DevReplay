import type { JSONContent } from "@tiptap/react";

const richNotesPrefix = "devreplay:notes:v1:";

export function readNotes(description: string): JSONContent {
  if (description.startsWith(richNotesPrefix)) {
    try {
      const document: JSONContent = JSON.parse(description.slice(richNotesPrefix.length));
      if (document?.type === "doc" && Array.isArray(document.content)) return document;
    } catch {
      // A legacy note can start with the same text.
    }
  }

  return {
    type: "doc",
    content: description.split(/\r?\n/).map((line) => ({
      type: "paragraph",
      ...(line ? { content: [{ type: "text", text: line }] } : {}),
    })),
  };
}

function noteText(node: JSONContent): string {
  if (node.type === "hardBreak") return "\n";
  return node.text ?? node.content?.map(noteText).join(node.type === "paragraph" || node.type === "heading" ? "" : "\n") ?? "";
}

export function plainNotes(description: string): string {
  return description.startsWith(richNotesPrefix) ? noteText(readNotes(description)) : description;
}

export function writeNotes(document: JSONContent): string {
  const plain = document.content?.every((block) =>
    block.type === "paragraph" && block.content?.every((node) => node.type === "text" && !node.marks?.length) !== false,
  );
  const text = noteText(document);
  return plain && !text.startsWith(richNotesPrefix) ? text : richNotesPrefix + JSON.stringify(document);
}
