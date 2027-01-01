import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import type { Extensions } from "@tiptap/react";
import { AdBlock, Callout, Embed, ImageBlock, MediaGroup, References } from "./nodes";
import { Badge } from "./badge";
import { Column, Columns } from "./columns";
import { CodeBlock } from "./codeBlock";
import { ExitKeys } from "./exitKeys";
import { ListKeys } from "./listKeys";
import { SlashKeys } from "./slashKeys";

export interface EditorHooks {
  onSlashKey: (e: KeyboardEvent) => boolean;
}

const base: Extensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, codeBlock: false }),
  CodeBlock,
  Underline,
  Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } }),
  Highlight,
  Badge,
  TaskList,
  TaskItem.configure({ nested: true }),
  Callout, ImageBlock, MediaGroup, AdBlock, Embed, References,
  Columns, Column,
  // allowTableNodeSelection: diperlukan agar tabel bisa diseret lewat handle blok
  Table.configure({ resizable: true, renderWrapper: true, cellMinWidth: 96, allowTableNodeSelection: true }),
  TableRow, TableHeader, TableCell,
];

/** ekstensi untuk mode baca (pratinjau): tanpa fitur menulis */
export const readerExtensions = (): Extensions => [...base];

export const editorExtensions = (h: EditorHooks): Extensions => [
  ...base,
  Placeholder.configure({
    includeChildren: true, // supaya petunjuk juga muncul di dalam kolom
    placeholder: ({ node, editor, pos }) => {
      const parent = editor.state.doc.resolve(pos).parent.type.name;
      if (parent !== "doc" && parent !== "column") return "";
      if (node.type.name === "heading") return "Judul bagian";
      return editor.isEmpty && parent === "doc" ? "Mulai dari kanvas kosong…" : "Ketik “/” untuk perintah";
    },
  }),
  ListKeys,
  ExitKeys,
  SlashKeys.configure({ onKeyDown: h.onSlashKey }),
];
