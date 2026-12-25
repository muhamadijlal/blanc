import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import { readerExtensions } from "./extensions";

/** Menampilkan dokumen Tiptap dalam mode baca. Dipakai oleh pratinjau editor dan halaman artikel. */
export function Reader({ content }: { content: JSONContent }) {
  const editor = useEditor({ extensions: readerExtensions(), content, editable: false }, [JSON.stringify(content)]);
  return <EditorContent editor={editor} />;
}
