import { useSettings } from "@/lib/settings";
import { AuthorName } from "@/components/blog/AuthorName";
import { useAuthor } from "@/lib/author";
import { ImageBox } from "@/components/blog/ui";

export function About() {
  const { authorBio, tagline } = useSettings();
  const author = useAuthor();
  return (
    <section className="wrap pt-10 lg:pt-16">
      <p className="label-mono">Tentang</p>
      <h1 className="display mt-3 max-w-[14ch] text-[clamp(2.75rem,9vw,8rem)]">{tagline || "Tulisan di atas kanvas putih."}</h1>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_minmax(0,680px)] lg:gap-20">
        <ImageBox seed={2} src={author?.avatar} className="aspect-[4/5] max-w-sm" label="Foto penulis" />
        <div className="prose-blanc space-y-6">
          <p><span translate="no">Blanc</span> berarti “putih” dalam bahasa Prancis: kanvas kosong tempat menulis. Di sini saya menuliskan apa saja yang sedang berputar di kepala.</p>
          <p>{authorBio}</p>
          <p>Penulis: <AuthorName className="font-medium" />.</p>
        </div>
      </div>
    </section>
  );
}
