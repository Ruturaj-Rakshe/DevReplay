
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";

export function findBlogBlockPosition(
    doc: ProseMirrorNode,
    blockPath: string
): number | null {
    const parts = blockPath.split(".");

    if (
        parts.length === 0 ||
        parts.length > 20 ||
        parts.some((part) => !/^(0|[1-9]\d*)$/.test(part))
    ) {
        return null;
    }

    const indexes = parts.map(Number);

    if (indexes.some((index) => !Number.isSafeInteger(index))) {
        return null;
    }

    let node = doc;
    let position = 0;

    for (let depth = 0; depth < indexes.length; depth++) {
        const index = indexes[depth]!;

        if (index >= node.childCount) {
            return null;
        }

        let offset = 0;

        for (let i = 0; i < index; i++) {
            offset += node.child(i).nodeSize;
        }

        position += offset;

        node = node.child(index);

        // Only enter a node's content if there are
        // more child indexes to process.
        if (depth < indexes.length - 1) {
            position += 1;
        }
    }

    if (
        !["paragraph", "heading", "codeBlock"].includes(node.type.name)
    ) {
        return null;
    }

    return position;
}
