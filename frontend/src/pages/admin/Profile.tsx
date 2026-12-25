import { useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/lib/settings";
import { useAuth } from "@/lib/auth";
import { PageHead } from "@/components/admin/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

interface Profile { name: string; username: string; email: string; bio: string; website: string; avatar: string | null }
const KEY = "blanc_profile";
const load = (name: string, email: string, bio: string): Profile => {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (s) return s; } catch { /* abaikan */ }
  return { name, username: "", email, bio, website: "", avatar: null };
};

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return <div className="flex flex-col gap-1.5"><Label htmlFor={id}>{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>;
}

export function ProfilePage() {
  const { user } = useAuth();
  const { authorBio } = useSettings();
  const [p, setP] = useState<Profile>(() => load(user?.name ?? "", user?.email ?? "", authorBio));
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [pwErr, setPwErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));

  const pick = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set("avatar", r.result as string);
    r.readAsDataURL(f);
    if (file.current) file.current.value = "";
  };
  const save = () => {
    setBusy(true);
    setTimeout(() => { localStorage.setItem(KEY, JSON.stringify(p)); setBusy(false); toast.success("Profil disimpan"); }, 700);
  };
  const changePw = () => {
    if (pw.next.length < 6) return setPwErr("Kata sandi baru minimal 6 karakter.");
    if (pw.next !== pw.again) return setPwErr("Konfirmasi kata sandi tidak sama.");
    setPwErr(""); setPw({ cur: "", next: "", again: "" }); toast.success("Kata sandi diperbarui");
  };
  const initials = p.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <>
      <PageHead title="Profil" desc="Atur identitas yang tampil di tulisanmu." action={<Button onClick={save} disabled={busy}>{busy && <Loader2 className="animate-spin" />}Simpan perubahan</Button>} />

      <div className="grid max-w-3xl gap-6">
        <section className="rounded-md border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-5">
            <Avatar className="size-20" translate="no">
              {p.avatar && <AvatarImage src={p.avatar} alt={p.name} />}
              <AvatarFallback className="bg-neutral-950 font-display text-xl font-extrabold text-white">{initials || "B"}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => file.current?.click()}><Camera />Ganti foto</Button>
                {p.avatar && <Button type="button" variant="ghost" size="sm" onClick={() => set("avatar", null)}><Trash2 />Hapus</Button>}
              </div>
              <p className="text-xs text-muted-foreground">JPG atau PNG. Tampil di kartu penulis artikel.</p>
            </div>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </div>

          <Separator className="my-6" />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Nama"><Input id="name" value={p.name} onChange={(e) => set("name", e.target.value)} translate="no" /></Field>
            <Field id="username" label="Username" hint="Dipakai di alamat profil."><Input id="username" value={p.username} onChange={(e) => set("username", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} /></Field>
            <Field id="email" label="Email"><Input id="email" type="email" value={p.email} onChange={(e) => set("email", e.target.value)} /></Field>
            <Field id="website" label="Situs web"><Input id="website" placeholder="https://" value={p.website} onChange={(e) => set("website", e.target.value)} /></Field>
            <div className="sm:col-span-2"><Field id="bio" label="Bio" hint={`${p.bio.length}/160 karakter`}><Textarea id="bio" rows={3} maxLength={160} value={p.bio} onChange={(e) => set("bio", e.target.value)} /></Field></div>
          </div>
        </section>

        <section className="rounded-md border bg-card p-5 sm:p-6">
          <h2 className="font-semibold">Ganti kata sandi</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            <Field id="cur" label="Kata sandi saat ini"><Input id="cur" type="password" autoComplete="current-password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /></Field>
            <Field id="next" label="Kata sandi baru"><Input id="next" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
            <Field id="again" label="Ulangi kata sandi"><Input id="again" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
          </div>
          {pwErr && <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{pwErr}</p>}
          <Button className="mt-5" variant="outline" onClick={changePw}>Perbarui kata sandi</Button>
        </section>
      </div>
    </>
  );
}
