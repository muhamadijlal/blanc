import { useState } from "react";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { TextSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { Check, ChevronDown, Copy, WrapText } from "lucide-react";
import { toast } from "sonner";
import { lowlight } from "@/lib/highlight";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** Bahasa yang bisa dipilih: [kode highlight.js, nama yang tampil]. */
export const CODE_LANGUAGES: [string, string][] = [
  ["plaintext", "Teks biasa"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["php", "PHP"],
  ["python", "Python"],
  ["go", "Go"],
  ["bash", "Bash"],
  ["shell", "Shell"],
  ["sql", "SQL"],
  ["json", "JSON"],
  ["yaml", "YAML"],
  ["xml", "HTML / XML"],
  ["css", "CSS"],
  ["java", "Java"],
  ["csharp", "C#"],
  ["cpp", "C++"],
  ["c", "C"],
  ["rust", "Rust"],
  ["ruby", "Ruby"],
  ["kotlin", "Kotlin"],
  ["swift", "Swift"],
  ["markdown", "Markdown"],
  ["diff", "Diff"],
];

const labelOf = (lang?: string | null) => CODE_LANGUAGES.find(([v]) => v === lang)?.[1] ?? "Teks biasa";

function CodeBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lang = (node.attrs.language as string | null) ?? "plaintext";
  // Pilihan penulis tersimpan di artikel. Pembaca boleh mengubahnya, tapi hanya untuk tampilannya sendiri.
  const [readerWrap, setReaderWrap] = useState<boolean | null>(null);
  const wrap = readerWrap ?? Boolean(node.attrs.wrap);
  const toggleWrap = () => (editor.isEditable ? updateAttributes({ wrap: !wrap }) : setReaderWrap(!wrap));
  const label = "select-none font-mono text-[11px] text-neutral-400";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(node.textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Gagal menyalin kode");
    }
  };

  return (
    <NodeViewWrapper className="relative my-6">
      <div contentEditable={false} className="absolute right-2 top-2 z-10 flex items-center gap-1">
      {editor.isEditable ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" aria-label="Pilih bahasa kode" className={`${label} inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-white/10 hover:text-neutral-200`}>
              {labelOf(lang)} <ChevronDown className="size-3" aria-hidden />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="max-h-72 w-48 gap-0 overflow-y-auto p-1">
            {CODE_LANGUAGES.map(([value, name]) => (
              <button
                key={value}
                type="button"
                onClick={() => { updateAttributes({ language: value }); setOpen(false); editor.commands.focus(); }}
                className="flex items-center justify-between rounded px-2.5 py-1.5 text-left text-sm hover:bg-neutral-100"
              >
                {name}
                {value === lang && <Check className="size-3.5" aria-hidden />}
              </button>
            ))}
          </PopoverContent>
        </Popover>
      ) : (
        <span className={`${label} px-2`}>{labelOf(lang)}</span>
      )}
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={toggleWrap} aria-pressed={wrap} aria-label="Bungkus baris panjang" title={wrap ? "Baris panjang dibungkus · klik agar bisa digeser" : "Baris panjang bisa digeser · klik untuk membungkus"}
        className={cn("inline-flex size-6 items-center justify-center rounded hover:bg-white/10 hover:text-neutral-200", wrap ? "bg-white/15 text-neutral-100" : "text-neutral-400")}>
        <WrapText className="size-3.5" aria-hidden />
      </button>
      <button type="button" onClick={copy} aria-label={copied ? "Kode disalin" : "Salin kode"} className="inline-flex size-6 items-center justify-center rounded text-neutral-400 hover:bg-white/10 hover:text-neutral-200">
        {copied ? <Check className="size-3.5 text-emerald-400" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
      </div>
      <pre className={cn("code-block", wrap && "is-wrapped")} translate="no"><NodeViewContent as="code" /></pre>
    </NodeViewWrapper>
  );
}

const INDENT = "  "; // satu tingkat indentasi = 2 spasi

/** Tab di dalam blok kode: sisipkan indentasi (atau indentasi semua baris yang dipilih). */
function indent(editor: Editor) {
  const { state, view } = editor;
  const { $from, $to, empty } = state.selection;
  if ($from.parent.type.name !== "codeBlock") return false;
  if (empty) {
    view.dispatch(state.tr.insertText(INDENT));
    return true;
  }
  return shiftLines(editor, (line) => INDENT + line);
}

/** Shift+Tab: kurangi satu tingkat indentasi pada baris yang dipilih. */
function outdent(editor: Editor) {
  if (editor.state.selection.$from.parent.type.name !== "codeBlock") return false;
  return shiftLines(editor, (line) => line.replace(/^(\t| {1,2})/, ""));
}

/** Ubah setiap baris yang tersentuh seleksi (hanya di dalam satu blok kode). */
function shiftLines(editor: Editor, change: (line: string) => string) {
  const { state, view } = editor;
  const { $from, $to } = state.selection;
  if (!$from.sameParent($to)) return true;

  const start = $from.start();
  const text = $from.parent.textContent;
  const from = $from.parentOffset;
  const to = $to.parentOffset;
  const blockStart = from === 0 ? 0 : text.lastIndexOf("\n", from - 1) + 1;
  const nl = text.indexOf("\n", to);
  const blockEnd = nl === -1 ? text.length : nl;

  const before = text.slice(blockStart, blockEnd);
  const after = before.split("\n").map(change).join("\n");
  if (before === after) return true;

  const tr = state.tr.insertText(after, start + blockStart, start + blockEnd);
  const delta = after.length - before.length;
  const firstLineShift = change(before.split("\n")[0]).length - before.split("\n")[0].length;
  tr.setSelection(TextSelection.create(tr.doc, Math.max(start + blockStart, $from.pos + firstLineShift), $to.pos + delta));
  view.dispatch(tr);
  return true;
}

/** Blok kode dengan pilihan bahasa di pojok kanan atas. Bahasa bawaan: teks biasa (tanpa tebakan warna). */
export const CodeBlock = CodeBlockLowlight.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      /** true = baris panjang dibungkus, false = digeser ke samping */
      wrap: {
        default: false,
        parseHTML: (el) => el.hasAttribute("data-wrap"),
        renderHTML: (attrs) => (attrs.wrap ? { "data-wrap": "" } : {}),
      },
    };
  },
  addNodeView: () => ReactNodeViewRenderer(CodeBlockView),
  addKeyboardShortcuts() {
    return { ...this.parent?.(), Tab: () => indent(this.editor), "Shift-Tab": () => outdent(this.editor) };
  },
}).configure({ lowlight, defaultLanguage: "plaintext", HTMLAttributes: { class: "code-block", translate: "no" } });
