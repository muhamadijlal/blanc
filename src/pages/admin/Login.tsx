import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { isAuthed } from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const DEMO = { email: "demo@blanc.id", pw: "blanc123" };

export function Login() {
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  if (isAuthed()) return <Navigate to="/admin" replace />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return setErr("Masukkan email yang valid.");
    if (email.trim().toLowerCase() !== DEMO.email || pw !== DEMO.pw) return setErr("Email atau kata sandi salah.");
    setErr(""); setBusy(true);
    setTimeout(() => { localStorage.setItem("blanc_auth", "1"); if (!localStorage.getItem("blanc_profile")) localStorage.setItem("blanc_profile", JSON.stringify({ name: "Muhammad", email: DEMO.email, avatar: null })); toast.success("Selamat datang kembali."); nav("/admin"); }, 700);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white lg:flex 3xl:p-20">
        <span translate="no" className="inline-flex items-end gap-[3px] font-brand text-3xl font-extrabold leading-none tracking-[-0.06em]">blanc<span className="mb-1 block size-[7px] border-[1.5px] border-white bg-neutral-950" /></span>
        <div>
          <p className="display max-w-[12ch] text-6xl xl:text-7xl 3xl:text-8xl">Mulai dari kanvas kosong…</p>
          <p className="mt-6 max-w-sm text-neutral-400">Ruang pribadi untuk menulis apa pun yang ada di kepala.</p>
        </div>
        <p className="font-mono text-xs text-neutral-500"><span translate="no">Blanc Studio</span> · Tulisan di atas kanvas putih.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <span translate="no" className="mb-10 inline-flex items-end gap-[3px] font-brand text-3xl font-extrabold leading-none tracking-[-0.06em] lg:hidden">blanc<span className="mb-1 block size-[7px] border-[1.5px] border-neutral-950 bg-white" /></span>
          <p className="label-mono"><span translate="no">Blanc Studio</span></p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-none tracking-[-0.035em]">Masuk</h1>
          <p className="mt-3 text-sm text-neutral-500">Hanya untuk pemilik blog.</p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" placeholder="kamu@email.com" />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between"><label htmlFor="pw" className="text-sm font-medium">Kata sandi</label><button type="button" onClick={() => toast("Fitur lupa kata sandi belum tersedia di versi UI.")} className="text-xs text-neutral-500 underline-offset-2 hover:underline">Lupa?</button></div>
              <div className="relative">
                <Input id="pw" type={show ? "text" : "password"} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className="h-11 pr-11" placeholder="••••••••" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1 top-1 rounded-md p-2.5 text-neutral-400 hover:text-neutral-950" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
              </div>
            </div>
            {err && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <Button className="h-11 w-full" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Masuk"}</Button>
          </form>

          <div className="mt-6 rounded-md border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm">
            <div className="label-mono mb-2">Akun demo</div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs"><dt className="text-neutral-500">Email</dt><dd>{DEMO.email}</dd><dt className="text-neutral-500">Sandi</dt><dd>{DEMO.pw}</dd></dl>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => { setEmail(DEMO.email); setPw(DEMO.pw); setErr(""); }}>Isi otomatis</Button>
          </div>

          <p className="mt-6 text-sm text-neutral-500"><Link to="/" className="font-medium text-neutral-950 underline underline-offset-4">Kembali ke blog</Link></p>
        </div>
      </main>
    </div>
  );
}
