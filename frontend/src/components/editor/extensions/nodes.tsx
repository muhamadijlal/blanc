import { useRef } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { ImagePlus, Link2, Minus, Plus } from "lucide-react";
import { AdSlot, ImageBox } from "@/components/blog/ui";
import { cn } from "@/lib/utils";

const readFile = (file: File) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(file); });
const isImage = (f: File) => f.type.startsWith("image/");

function Pic({ src, seed, className, alt }: { src?: string | null; seed?: number; className?: string; alt?: string }) {
  // gambar unggahan tampil utuh sesuai ukuran aslinya (tanpa dipotong); placeholder tetap berasio
  const natural = className?.split(" ").filter((c) => !c.startsWith("aspect-")).join(" ");
  return src ? <img src={src} alt={alt ?? ""} className={cn("block h-auto w-full rounded-sm", natural)} draggable={false} /> : <ImageBox seed={seed ?? 0} className={className} />;
}

/* ---------- Callout ---------- */
export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  parseHTML: () => [{ tag: "aside.callout" }],
  renderHTML: ({ HTMLAttributes }) => ["aside", mergeAttributes(HTMLAttributes, { class: "callout" }), 0],
  addNodeView: () => ReactNodeViewRenderer(() => (
    <NodeViewWrapper className="my-6 rounded-md bg-neutral-100 px-5 py-4">
      <div className="label-mono mb-1" contentEditable={false}>Catatan</div>
      <NodeViewContent className="callout-body" />
    </NodeViewWrapper>
  )),
});

/* ---------- Gambar (drag & drop, paste, caption, lebar) ---------- */
type Width = "normal" | "wide" | "full";
const widthCls: Record<Width, string> = { normal: "", wide: "lg:-mx-10", full: "lg:-mx-20" };

function ImageView({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const { src, seed, caption, width } = node.attrs as { src: string | null; seed: number; caption: string; width: Width };
  const editable = editor.isEditable;
  return (
    <NodeViewWrapper as="figure" data-drag-handle className={cn("my-8 transition-all", widthCls[width])}>
      <div className="relative">
        <Pic src={src} seed={seed} className="aspect-[3/2]" alt={caption} />
        {selected && editable && (
          <div className="absolute right-2 top-2 flex gap-1 rounded-md bg-neutral-950 p-1 text-xs text-white" contentEditable={false}>
            {(["normal", "wide", "full"] as Width[]).map((w) => <button key={w} onClick={() => updateAttributes({ width: w })} className={cn("rounded-sm px-2 py-1 capitalize", width === w ? "bg-white text-neutral-950" : "hover:bg-white/15")}>{w}</button>)}
          </div>
        )}
      </div>
      {editable ? (
        <input value={caption} onChange={(e) => updateAttributes({ caption: e.target.value })} placeholder="Tambahkan caption…" className="mt-2 w-full bg-transparent text-sm text-neutral-500 outline-none placeholder:text-neutral-300" aria-label="Caption gambar" />
      ) : caption ? <figcaption className="mt-2 text-sm text-neutral-500">{caption}</figcaption> : null}
    </NodeViewWrapper>
  );
}

export const ImageBlock = Node.create({
  name: "imageBlock",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null }, seed: { default: 2 }, caption: { default: "" }, width: { default: "normal" } }),
  parseHTML: () => [{ tag: "figure.img" }],
  renderHTML: ({ HTMLAttributes }) => ["figure", { class: "img" }, ["img", { src: HTMLAttributes.src ?? "", alt: HTMLAttributes.caption }]],
  addNodeView: () => ReactNodeViewRenderer(ImageView),
  addProseMirrorPlugins() {
    const type = this.type;
    return [new Plugin({
      key: new PluginKey("imageDrop"),
      props: {
        handleDrop(view, event) {
          const files = [...(event.dataTransfer?.files ?? [])].filter(isImage);
          if (!files.length) return false;
          event.preventDefault();
          const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? view.state.selection.from;
          files.forEach(async (f, i) => { const src = await readFile(f); view.dispatch(view.state.tr.insert(pos + i, type.create({ src, caption: f.name.replace(/\.[^.]+$/, "") }))); });
          return true;
        },
        handlePaste(view, event) {
          const files = [...(event.clipboardData?.files ?? [])].filter(isImage);
          if (!files.length) return false;
          event.preventDefault();
          files.forEach(async (f) => { const src = await readFile(f); view.dispatch(view.state.tr.replaceSelectionWith(type.create({ src }))); });
          return true;
        },
      },
    })];
  },
});

/* ---------- Gallery & Slider ---------- */
type Img = { src?: string; seed: number };
type Variant = "hero" | "two" | "three" | "masonry";
const variants: Array<[Variant, string]> = [["hero", "1 besar + 2"], ["two", "2 kolom"], ["three", "3 kolom"], ["masonry", "Masonry"]];

function MediaView({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const { kind, variant, images } = node.attrs as { kind: "gallery" | "slider"; variant: Variant; images: Img[] };
  const editable = editor.isEditable;
  const file = useRef<HTMLInputElement>(null);
  const add = async (files: FileList | null) => {
    if (!files) return;
    const next = [...images];
    for (const f of [...files].filter(isImage)) next.push({ src: await readFile(f), seed: next.length });
    updateAttributes({ images: next });
  };
  const im = (i: number, cls: string) => <Pic key={i} src={images[i]?.src} seed={images[i]?.seed ?? i} className={cls} />;
  let body;
  if (kind === "slider")
    body = <div className="no-scrollbar flex snap-x snap-mandatory items-start gap-3 overflow-x-auto">{images.map((_, i) => <div key={i} className="w-[80%] shrink-0 snap-center sm:w-[70%]">{im(i, "aspect-[4/3]")}</div>)}</div>;
  else if (variant === "two") body = <div className="grid grid-cols-2 gap-3">{images.slice(0, 2).map((_, i) => im(i, "aspect-square"))}</div>;
  else if (variant === "three") body = <div className="grid grid-cols-3 gap-3">{images.slice(0, 3).map((_, i) => im(i, "aspect-[3/4]"))}</div>;
  else if (variant === "hero") body = <div className="grid grid-cols-2 gap-3"><div className="col-span-2">{im(0, "aspect-[2/1]")}</div>{im(1, "aspect-[4/3]")}{im(2, "aspect-[4/3]")}</div>;
  else body = <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">{images.map((_, i) => <div key={i} className="break-inside-avoid">{im(i, ["aspect-[3/4]", "aspect-square", "aspect-[4/5]"][i % 3])}</div>)}</div>;

  return (
    <NodeViewWrapper data-drag-handle className="my-8">
      <div className="relative">{body}</div>
      {selected && editable && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs" contentEditable={false}>
          <span className="label-mono">{kind === "slider" ? "Slider" : "Gallery"}</span>
          {kind === "gallery" && variants.map(([v, l]) => <button key={v} onClick={() => updateAttributes({ variant: v })} className={cn("rounded-md border px-2.5 py-1", variant === v ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200 hover:border-neutral-400")}>{l}</button>)}
          <button onClick={() => file.current?.click()} className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 hover:border-neutral-400"><ImagePlus className="size-3.5" /> Tambah</button>
          <button onClick={() => images.length > 1 && updateAttributes({ images: images.slice(0, -1) })} className="inline-flex items-center rounded-md border border-neutral-200 px-2 py-1 hover:border-neutral-400" aria-label="Kurangi gambar"><Minus className="size-3.5" /></button>
          <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
        </div>
      )}
    </NodeViewWrapper>
  );
}

export const MediaGroup = Node.create({
  name: "mediaGroup",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    kind: { default: "gallery" },
    variant: { default: "hero" },
    images: { default: [{ seed: 5 }, { seed: 3 }, { seed: 0 }, { seed: 1 }] },
  }),
  parseHTML: () => [{ tag: "div.media-group" }],
  renderHTML: () => ["div", { class: "media-group" }],
  addNodeView: () => ReactNodeViewRenderer(MediaView),
});

/* ---------- Slot iklan ---------- */
export const AdBlock = Node.create({
  name: "adBlock",
  group: "block",
  atom: true,
  draggable: true,
  parseHTML: () => [{ tag: "div.ad-block" }],
  renderHTML: () => ["div", { class: "ad-block" }],
  // Di editor: penanda posisi. Di halaman baca: iklan sungguhan (slot "tengah konten").
  addNodeView: () => ReactNodeViewRenderer(({ editor }: NodeViewProps) => (
    <NodeViewWrapper data-drag-handle className="my-8">
      {editor.isEditable ? (
        <div className="flex h-24 flex-col items-center justify-center gap-1 rounded-sm bg-neutral-100" contentEditable={false}>
          <span className="label-mono">Iklan</span><span className="text-sm text-neutral-400">Iklan tampil di sini</span>
        </div>
      ) : <AdSlot size="inline" slot="ad2" />}
    </NodeViewWrapper>
  )),
});

/* ---------- Embed / Link ---------- */
function EmbedView({ node, updateAttributes, editor }: NodeViewProps) {
  const url = node.attrs.url as string;
  let host = "";
  try { host = new URL(url).hostname; } catch { /* url belum valid */ }
  return (
    <NodeViewWrapper className="my-8">
      {editor.isEditable && (
        <div className="mb-2 flex items-center gap-2 text-sm" contentEditable={false}>
          <Link2 className="size-4 text-neutral-400" />
          <input onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} value={url} onChange={(e) => updateAttributes({ url: e.target.value })} placeholder="Tempel tautan (https://…)" className="w-full bg-transparent outline-none placeholder:text-neutral-300" aria-label="URL embed" />
        </div>
      )}
      <a href={host ? url : undefined} target="_blank" rel="noreferrer" className="block rounded-md border border-neutral-200 p-5 transition-colors hover:border-neutral-400" contentEditable={false}>
        <div className="label-mono">Tautan</div>
        <div className="mt-1 font-display text-xl font-extrabold tracking-tight">{host || "Belum ada tautan"}</div>
        {host && <div className="mt-1 truncate text-sm text-neutral-500">{url}</div>}
      </a>
    </NodeViewWrapper>
  );
}
export const Embed = Node.create({
  name: "embed",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ url: { default: "" } }),
  parseHTML: () => [{ tag: "div.embed" }],
  renderHTML: ({ HTMLAttributes }) => ["div", { class: "embed", "data-url": HTMLAttributes.url }],
  addNodeView: () => ReactNodeViewRenderer(EmbedView),
});

/* ---------- Referensi bernomor ---------- */
function RefsView({ node, updateAttributes, editor }: NodeViewProps) {
  const items = node.attrs.items as string[];
  return (
    <NodeViewWrapper className="my-10 border-t border-neutral-200 pt-8">
      <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em]" contentEditable={false}>Referensi</h2>
      {editor.isEditable ? (
        <div contentEditable={false} className="mt-4">
          <textarea onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} value={items.join("\n")} onChange={(e) => updateAttributes({ items: e.target.value.split("\n") })} rows={Math.max(3, items.length)} placeholder="Satu referensi per baris" className="w-full resize-none rounded-md bg-neutral-50 p-3 caret-neutral-950 font-sans text-[15px] leading-relaxed outline-none placeholder:text-neutral-300" aria-label="Daftar referensi" />
          <p className="mt-1 text-xs text-neutral-400">Tampil bernomor [1], [2], … di artikel.</p>
        </div>
      ) : (
        <ol className="mt-5 space-y-3 text-[15px]">{items.filter(Boolean).map((r, i) => <li key={i} className="flex gap-4"><span className="font-mono text-neutral-400">[{i + 1}]</span><span className="underline decoration-neutral-300 underline-offset-4">{r}</span></li>)}</ol>
      )}
    </NodeViewWrapper>
  );
}
export const References = Node.create({
  name: "references",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ items: { default: [""] } }),
  parseHTML: () => [{ tag: "section.references" }],
  renderHTML: () => ["section", { class: "references" }],
  addNodeView: () => ReactNodeViewRenderer(RefsView),
});

export const AddIcon = Plus;
