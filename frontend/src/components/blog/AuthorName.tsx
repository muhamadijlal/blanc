import { useAuthor } from "@/lib/author";

/** Nama penulis (dari database). Kalau punya GitHub, jadi tautan ke profilnya. */
export function AuthorName({ className }: { className?: string }) {
  const author = useAuthor();
  if (!author) return <span className={className}>…</span>;
  if (!author.githubUrl) return <span translate="no" className={className}>{author.name}</span>;
  return (
    <a href={author.githubUrl} target="_blank" rel="noopener noreferrer" translate="no" className={`${className ?? ""} underline-offset-4 hover:underline`}>
      {author.name}
    </a>
  );
}
