import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

/** meneruskan tombol panah/Enter/Esc ke slash menu saat menu terbuka */
export const SlashKeys = Extension.create<{ onKeyDown: (e: KeyboardEvent) => boolean }>({
  name: "slashKeys",
  addOptions: () => ({ onKeyDown: () => false }),
  addProseMirrorPlugins() {
    const ext = this;
    return [new Plugin({ key: new PluginKey("slashKeys"), props: { handleKeyDown: (_v, e) => ext.options.onKeyDown(e) } })];
  },
});
