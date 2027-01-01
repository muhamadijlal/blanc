import { Node, findParentNode, mergeAttributes } from "@tiptap/core";
import { Fragment, type Node as PMNode } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    columns: {
      /** sisipkan bagian dua kolom di posisi kursor */
      insertColumns: () => ReturnType;
      /** kembalikan bagian dua kolom menjadi satu kolom biasa (isi tetap ada) */
      unwrapColumns: () => ReturnType;
      /** hapus bagian dua kolom beserta isinya */
      deleteColumns: () => ReturnType;
      /** pastikan ada paragraf setelah blok tempat kursor berada, supaya penulis bisa lanjut menulis di bawahnya */
      ensureParagraphAfter: (name: string) => ReturnType;
    };
  }
}

const findColumns = findParentNode((n) => n.type.name === "columns");

const isBlank = (column: PMNode) => column.childCount === 1 && column.child(0).type.name === "paragraph" && column.child(0).content.size === 0;

/** Satu kolom di dalam bagian dua kolom */
export const Column = Node.create({
  name: "column",
  content: "block+",
  isolating: true,
  selectable: false,
  parseHTML: () => [{ tag: "div.column" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "column" }), 0],
});

/** Bagian dua kolom. Hanya blok di dalamnya yang terbagi; blok lain tetap selebar artikel. */
export const Columns = Node.create({
  name: "columns",
  group: "block",
  content: "column column",
  isolating: true,
  defining: true,
  parseHTML: () => [{ tag: "div.columns-block" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "columns-block" }), 0],

  addCommands() {
    return {
      insertColumns: () => ({ tr, dispatch }) => {
        const node = this.type.createAndFill();
        if (!node) return false;
        if (dispatch) {
          const offset = tr.selection.from + 1;
          tr.replaceSelectionWith(node);
          tr.setSelection(TextSelection.near(tr.doc.resolve(offset))).scrollIntoView();
        }
        return true;
      },
      unwrapColumns: () => ({ tr, dispatch }) => {
        const found = findColumns(tr.selection);
        if (!found) return false;
        if (dispatch) {
          let blocks = Fragment.empty;
          found.node.forEach((column) => { if (!isBlank(column)) blocks = blocks.append(column.content); });
          if (!blocks.size) blocks = found.node.child(0).content;
          tr.replaceWith(found.pos, found.pos + found.node.nodeSize, blocks);
          tr.setSelection(TextSelection.near(tr.doc.resolve(found.pos)));
        }
        return true;
      },
      deleteColumns: () => ({ tr, dispatch }) => {
        const found = findColumns(tr.selection);
        if (!found) return false;
        if (dispatch) {
          tr.replaceWith(found.pos, found.pos + found.node.nodeSize, tr.doc.type.schema.nodes.paragraph.create());
          tr.setSelection(TextSelection.near(tr.doc.resolve(found.pos)));
        }
        return true;
      },
      ensureParagraphAfter: (name) => ({ tr, dispatch }) => {
        const found = findParentNode((n) => n.type.name === name)(tr.selection);
        if (!found) return false;
        const end = found.pos + found.node.nodeSize;
        if (dispatch && !tr.doc.resolve(end).nodeAfter) tr.insert(end, tr.doc.type.schema.nodes.paragraph.create());
        return true;
      },
    };
  },

  addKeyboardShortcuts() {
    return {
      // Backspace saat kedua kolom masih kosong: batalkan pembagian kolom
      Backspace: () => {
        const { selection } = this.editor.state;
        const found = selection.empty ? findColumns(selection) : undefined;
        if (!found || !isBlank(found.node.child(0)) || !isBlank(found.node.child(1))) return false;
        return this.editor.commands.unwrapColumns();
      },
    };
  },
});
