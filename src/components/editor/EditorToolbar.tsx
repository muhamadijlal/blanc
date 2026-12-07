import { useEffect, useReducer, useRef, useState } from "react";
import { Link as RLink } from "react-router-dom";
import type { Editor } from "@tiptap/core";
import { ArrowLeft, Bold, Check, ChevronDown, Eye, FileText, Heading1, Heading2, Heading3, ImageIcon, Italic, Link2, List, ListOrdered, Loader2, MoreVertical, Redo2, SettingsIcon, Strikethrough, Underline, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type SaveState = "saved" | "dirty" | "saving";

const Sep = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-neutral-200 sm:mx-2" />;

function Tool({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={cn("grid size-8 shrink-0 place-items-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:pointer-events-none disabled:opacity-30", active && "bg-neutral-100 text-neutral-950")}>
      {children}
    </button>
  );
}

/** Header kanvas: satu baris toolbar (File, undo/redo, gaya teks, format, heading, daftar, tautan, gambar, lainnya) + status simpan */
export function EditorToolbar({ editor, saveState, words, onPreview, onSettings, onPublish, status }: {
  editor: Editor; saveState: SaveState; words: number; onPreview: () => void; onSettings: () => void; onPublish: () => void; status: React.ReactNode;
}) {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const [url, setUrl] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { editor.on("transaction", tick); return () => { editor.off("transaction", tick); }; }, [editor]);

  const c = () => editor.chain().focus();
  const style = editor.isActive("heading", { level: 1 }) ? "Heading 1" : editor.isActive("heading", { level: 2 }) ? "Heading 2" : editor.isActive("heading", { level: 3 }) ? "Heading 3" : "Normal Text";
  const applyLink = () => {
    const href = url.trim();
    (href ? c().extendMarkRange("link").setLink({ href: /^https?:\/\//.test(href) ? href : `https://${href}` }) : c().extendMarkRange("link").unsetLink()).run();
    setLinkOpen(false);
  };
  const pickImage = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => c().insertContent({ type: "imageBlock", attrs: { src: r.result as string, caption: f.name.replace(/\.[^.]+$/, "") } }).run();
    r.readAsDataURL(f);
    if (file.current) file.current.value = "";
  };
  const H = ({ n, I }: { n: 1 | 2 | 3; I: typeof Heading1 }) => <Tool label={`Heading ${n}`} active={editor.isActive("heading", { level: n })} onClick={() => c().toggleHeading({ level: n }).run()}><I className="size-4" /></Tool>;

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-14 items-center gap-0.5 px-2 sm:px-5">
        <Button asChild variant="ghost" size="icon-sm" className="shrink-0"><RLink to="/admin/artikel" aria-label="Kembali ke daftar artikel"><ArrowLeft className="size-4" /></RLink></Button>

        <div className="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto px-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="shrink-0 px-2.5 text-sm font-normal"><FileText className="size-4 sm:hidden" /><span className="hidden sm:inline">File</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={8} className="min-w-52 p-1.5">
              <DropdownMenuGroup>
                <DropdownMenuItem className="gap-3 px-3 py-2" onSelect={onPreview}><Eye />Pratinjau</DropdownMenuItem>
                <DropdownMenuItem className="gap-3 px-3 py-2" onSelect={onSettings}><SettingsIcon />Pengaturan tulisan</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <div className="px-3 py-2 font-mono text-xs text-neutral-500">{words} kata · {Math.max(1, Math.round(words / 200))} menit baca</div>
            </DropdownMenuContent>
          </DropdownMenu>
          <Sep />
          <Tool label="Urungkan (Ctrl+Z)" disabled={!editor.can().undo()} onClick={() => c().undo().run()}><Undo2 className="size-4" /></Tool>
          <Tool label="Ulangi (Ctrl+Shift+Z)" disabled={!editor.can().redo()} onClick={() => c().redo().run()}><Redo2 className="size-4" /></Tool>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="ml-1 shrink-0 gap-1 px-2.5 text-sm font-normal">{style}<ChevronDown className="size-3.5 text-neutral-400" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={8} className="min-w-44 p-1.5">
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().setParagraph().run()}>Normal Text</DropdownMenuItem>
              {([1, 2, 3] as const).map((n) => <DropdownMenuItem key={n} className="px-3 py-2" onSelect={() => c().toggleHeading({ level: n }).run()}>Heading {n}</DropdownMenuItem>)}
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().toggleCodeBlock().run()}>Blok kode</DropdownMenuItem>
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().toggleBlockquote().run()}>Kutipan</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Sep />
          <Tool label="Tebal (Ctrl+B)" active={editor.isActive("bold")} onClick={() => c().toggleBold().run()}><Bold className="size-4" /></Tool>
          <Tool label="Miring (Ctrl+I)" active={editor.isActive("italic")} onClick={() => c().toggleItalic().run()}><Italic className="size-4" /></Tool>
          <Tool label="Garis bawah (Ctrl+U)" active={editor.isActive("underline")} onClick={() => c().toggleUnderline().run()}><Underline className="size-4" /></Tool>
          <Tool label="Coret" active={editor.isActive("strike")} onClick={() => c().toggleStrike().run()}><Strikethrough className="size-4" /></Tool>
          <Sep />
          <H n={1} I={Heading1} /><H n={2} I={Heading2} /><H n={3} I={Heading3} />
          <Sep />
          <Tool label="Daftar poin" active={editor.isActive("bulletList")} onClick={() => c().toggleBulletList().run()}><List className="size-4" /></Tool>
          <Tool label="Daftar angka" active={editor.isActive("orderedList")} onClick={() => c().toggleOrderedList().run()}><ListOrdered className="size-4" /></Tool>
          <Popover open={linkOpen} onOpenChange={(o) => { setLinkOpen(o); if (o) setUrl(editor.getAttributes("link").href ?? ""); }}>
            <PopoverTrigger asChild>
              <button type="button" title="Tautan" aria-label="Tautan" aria-pressed={editor.isActive("link")} onMouseDown={(e) => e.preventDefault()} className={cn("grid size-8 shrink-0 place-items-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950", editor.isActive("link") && "bg-neutral-100 text-neutral-950")}><Link2 className="size-4" /></button>
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={8} className="w-72 p-3" onCloseAutoFocus={(e) => { e.preventDefault(); editor.commands.focus(); }}>
              <form onSubmit={(e) => { e.preventDefault(); applyLink(); }} className="flex gap-2">
                <Input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Tempel tautan…" aria-label="URL tautan" />
                <Button type="submit" size="icon" aria-label="Terapkan tautan"><Check className="size-4" /></Button>
              </form>
            </PopoverContent>
          </Popover>
          <Tool label="Gambar" onClick={() => file.current?.click()}><ImageIcon className="size-4" /></Tool>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pickImage(e.target.files?.[0])} />
          <Sep />
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button type="button" aria-label="Lainnya" title="Lainnya" className="grid size-8 shrink-0 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"><MoreVertical className="size-4" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={8} className="min-w-48 p-1.5">
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().toggleCodeBlock().run()}>Blok kode</DropdownMenuItem>
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().setHorizontalRule().run()}>Pemisah</DropdownMenuItem>
              <DropdownMenuItem className="px-3 py-2" onSelect={() => c().clearNodes().unsetAllMarks().run()}>Hapus format</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pl-1 sm:gap-2">
          <span aria-live="polite" className={cn("inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm", saveState === "saved" ? "bg-emerald-50 text-emerald-700" : saveState === "saving" ? "bg-neutral-100 text-neutral-600" : "bg-amber-50 text-amber-700")}>
            {saveState === "saved" ? <Check className="size-3.5" /> : saveState === "saving" ? <Loader2 className="size-3.5 animate-spin" /> : <span className="size-1.5 rounded-full bg-amber-500" />}
            <span className="hidden sm:inline">{saveState === "saved" ? "Tersimpan" : saveState === "saving" ? "Menyimpan…" : "Belum disimpan"}</span>
          </span>
          <span className="hidden md:block">{status}</span>
          <Button className="px-3 sm:px-4" onClick={onPublish}>Publish</Button>
        </div>
      </div>
    </header>
  );
}
