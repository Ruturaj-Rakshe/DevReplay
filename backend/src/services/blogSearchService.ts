import { getAllBlogs } from "./blogServices.js";
import type { TipTapNode, SearchableBlock } from "../types/blog.types.js";

// Extract visible text from a TipTap node.
function extractText(node: TipTapNode): string {
  if (node.type === "text") {
    return node.text ?? "";
  }

  if (node.type === "hardBreak") {
    return " ";
  }

  const children = node.content ?? [];

  const extractedParts = children.map((child) => {
    return extractText(child);
  });

  return extractedParts.join("");
}

// Convert a stored blog into searchable blocks.
export function extractBlogBlocks(storedContent: string): SearchableBlock[] {
  let document: TipTapNode;

  try {
    document = JSON.parse(storedContent);
  } catch {
    // Support older blogs containing plain text.
    return storedContent
      .split(/\r?\n\s*\r?\n/)
      .map((text, index) => ({
        blockPath: String(index),
        text: text.trim(),
      }))
      .filter((block) => block.text.length > 0);
  }

  if (
    !document ||
    typeof document !== "object" ||
    !Array.isArray(document.content)
  ) {
    return [];
  }

  const blocks: SearchableBlock[] = [];

  function visit(node: TipTapNode, path: number[]) {
    // TipTap blocks that contain searchable text.
    const searchableTypes = new Set(["paragraph", "heading", "codeBlock"]);

    if (node.type && searchableTypes.has(node.type)) {
      const text = extractText(node).trim();

      if (text) {
        blocks.push({
          blockPath: path.join("."),
          text,
        });
      }

      return;
    }

    // Traverse nested structures like lists
    // and blockquotes.
    for (let index = 0; index < (node.content?.length ?? 0); index++) {
      const child = node.content![index];

      if (child) {
        visit(child, [...path, index]);
      }
    }
  }

  visit(document, []);

  return blocks;
}

// Find paragraphs containing the search phrase.
export async function searchUserBlogs(userId: number, query: string) {
  const blogs = await getAllBlogs(userId);

  const normalizedQuery = query.toLowerCase().trim().replace(/\s+/g, " ");

  const results: {
    type: "blog";
    id: number;
    title: string;
    snippet: string;
    blockPath: string;
    matchField?: "title" | "description" | "content";
  }[] = [];

  if (!normalizedQuery) {
    return results;
  }

  for (const blog of blogs) {
    if (blog.title.toLowerCase().includes(normalizedQuery)) {
      results.push({
        type: "blog",
        id: blog.id,
        title: blog.title,
        snippet: blog.title,
        blockPath: "",
        matchField: "title",
      });
    }

    const blocks = extractBlogBlocks(blog.content);

    for (const block of blocks) {
      const normalizedText = block.text.toLowerCase().replace(/\s+/g, " ");

      if (!normalizedText.includes(normalizedQuery)) {
        continue;
      }

      results.push({
        type: "blog",
        id: blog.id,
        title: blog.title,
        snippet: block.text.slice(0, 500),
        blockPath: block.blockPath,
      });
    }
  }

  return results;
}
