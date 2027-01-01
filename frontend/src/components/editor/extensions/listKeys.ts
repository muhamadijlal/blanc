import { Extension, type Editor } from "@tiptap/core";

const ITEMS = ["listItem", "taskItem"];
const LISTS = ["bulletList", "orderedList", "taskList"];

/**
 * Backspace di awal baris untuk daftar poin, angka, dan to-do.
 * Bawaan ProseMirror menggabungkan baris ke item sebelumnya, sehingga bullet hilang tetapi teks tetap menjorok.
 */
function backspace(editor: Editor): boolean {
  const { $from, empty } = editor.state.selection;
  if (!empty || $from.parentOffset > 0 || $from.depth < 1) return false;
  const parent = $from.node(-1);
  const index = $from.index(-1);

  if (ITEMS.includes(parent.type.name)) {
    // awal item: keluar satu tingkat; di tingkat teratas menjadi paragraf biasa
    if (index === 0) {
      return editor.commands.first(({ commands }) => [
        () => commands.undoInputRule(), // baru saja mengetik "- ": kembalikan ke teks aslinya
        () => commands.liftListItem(parent.type.name),
      ]);
    }
    // baris tanpa bullet di dalam item (mis. dari tulisan lama): pisahkan jadi item sendiri, lalu keluarkan
    if ($from.parent.type.name === "paragraph") {
      // dua transaksi: liftListItem gagal bila digabung dengan langkah lain
      editor.view.dispatch(editor.state.tr.split($from.before()));
      return editor.commands.liftListItem(parent.type.name);
    }
    return false;
  }

  // paragraf tepat setelah daftar: sambung ke teks item terakhir, bukan menjadi item baru
  const before = parent.maybeChild(index - 1);
  return before && LISTS.includes(before.type.name) ? editor.commands.joinTextblockBackward() : false;
}

export const ListKeys = Extension.create({
  name: "listKeys",
  priority: 1000, // harus lebih dulu daripada Backspace bawaan
  addKeyboardShortcuts() {
    const run = () => backspace(this.editor);
    return { Backspace: run, "Mod-Backspace": run, "Shift-Backspace": run };
  },
});
