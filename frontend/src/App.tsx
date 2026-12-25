import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { MotionConfig } from "motion/react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { Home } from "@/pages/Home";
import { Category } from "@/pages/Category";
import { Article } from "@/pages/Article";
import { About } from "@/pages/About";
import { Login } from "@/pages/admin/Login";
import { Dashboard } from "@/pages/admin/Dashboard";
import { Articles } from "@/pages/admin/Articles";
import { ArticleStats, StatsAll } from "@/pages/admin/Stats";
import { Ads, Categories, SettingsPage } from "@/pages/admin/Manage";
import { ProfilePage } from "@/pages/admin/Profile";
import { EditorPage } from "@/pages/admin/EditorPage";
import { RequireAuth } from "@/layouts/RequireAuth";
import { initAuth } from "@/lib/auth";

export default function App() {
  useEffect(() => { void initAuth(); }, []);
  return (
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Toaster position="bottom-center" toastOptions={{ className: "!rounded-md !border-neutral-200 !font-sans", classNames: { error: "!border-red-200 !bg-red-50 !text-red-700 [&_[data-icon]]:!text-red-600" } }} />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="kategori/:slug" element={<Category />} />
          <Route path="tulisan/:slug" element={<Article />} />
          <Route path="tentang" element={<About />} />
        </Route>
        <Route path="admin/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route path="admin/artikel/baru" element={<EditorPage />} />
          <Route path="admin/artikel/:id/edit" element={<EditorPage />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="artikel" element={<Articles />} />
            <Route path="artikel/:id/statistik" element={<ArticleStats />} />
            <Route path="statistik" element={<StatsAll />} />
            <Route path="kategori" element={<Categories />} />
            <Route path="iklan" element={<Ads />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route path="pengaturan" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  );
}
