export type TipTapNode = {
    type?: string;
    text?: string;
    content?: TipTapNode[];
};

// One searchable paragraph or heading.
export type SearchableBlock = {
    blockPath: string;
    text: string;
};