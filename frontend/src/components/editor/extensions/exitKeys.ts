import { Extension } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";

/** wadah tempat kursor bisa terjebak -> blok induk yang harus ditinggalkan */
const EXITS: Record<string, string> = { tableCell: "table", tableHeader: "table", column: "columns" };

/**
 * Enter dua kali di akhir sel tabel atau kolom: keluar ke paragraf di bawah bloknya.
 * Enter pertama membuat baris kosong; Enter kedua membuang baris kosong itu lalu memindahkan kursor.
 */
export const ExitKeys = Extension.create({
  name: "exitKeys",
  priority: 1000, // harus lebih dulu daripada Enter bawaan
  addKeyboardShortcuts() {
    return {
      Enter: () => {
        const { $from, empty } = this.editor.state.selection;
        if (!empty || $from.depth < 2 || $from.parent.type.name !== "paragraph" || $from.parent.content.size > 0) return false;
        const box = $from.node(-1);
        const outer = EXITS[box.type.name];
        const index = $from.index(-1);
        if (!outer || index === 0 || index !== box.childCount - 1) return false;

        let depth = $from.depth - 2;
        while (depth > 0 && $from.node(depth).type.name !== outer) depth--;
        if (depth === 0) return false;

        return this.editor.commands.command(({ tr, dispatch }) => {
          if (!dispatch) return true;
          const end = $from.after(depth);
          tr.delete($from.before(), $from.after());
          const below = tr.mapping.map(end);
          const next = tr.doc.resolve(below).nodeAfter;
          // pakai paragraf kosong yang sudah ada di bawahnya; kalau tidak ada, buat baru
          if (next?.type.name !== "paragraph" || next.content.size > 0) tr.insert(below, tr.doc.type.schema.nodes.paragraph.create());
          tr.setSelection(TextSelection.create(tr.doc, below + 1)).scrollIntoView();
          return true;
        });
      },
    };
  },
});
