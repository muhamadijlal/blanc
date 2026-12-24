import StarterKit from "@tiptap/starter-kit";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { lowlight } from "@/lib/highlight";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import type { Extensions } from "@tiptap/react";
import { AdBlock, Callout, Embed, ImageBlock, MediaGroup, References } from "./nodes";
import { SlashKeys } from "./slashKeys";

export interface EditorHooks {
  onSlashKey: (e: KeyboardEvent) => boolean;
}

const base: Extensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, codeBlock: false }),
  CodeBlockLowlight.configure({ lowlight, HTMLAttributes: { class: "code-block", translate: "no" } }),
  Underline,
  Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } }),
  Highlight,
  TaskList,
  TaskItem.configure({ nested: true }),
  Callout, ImageBlock, MediaGroup, AdBlock, Embed, References,
];

/** ekstensi untuk mode baca (pratinjau): tanpa fitur menulis */
export const readerExtensions = (): Extensions => [...base];

export const editorExtensions = (h: EditorHooks): Extensions => [
  ...base,
  Placeholder.configure({
    placeholder: ({ node, editor }) => {
      if (node.type.name === "heading") return "Judul bagian";
      return editor.isEmpty ? "Mulai dari kanvas kosong…" : "Ketik “/” untuk perintah";
    },
  }),
  SlashKeys.configure({ onKeyDown: h.onSlashKey }),
];
