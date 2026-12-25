import { query } from "../config/database.js";
import { AppError } from "../utils/AppError.js";

/** Penulis blog = user pertama di database (blog ini hanya punya satu penulis). */
export async function getAuthor() {
  const [user] = await query("SELECT name, github, avatar FROM users ORDER BY id LIMIT 1");
  if (!user) throw AppError.notFound("Penulis belum ada. Jalankan `npm run db:seed`");
  return {
    name: user.name,
    github: user.github,
    avatar: user.avatar,
    githubUrl: user.github ? `https://github.com/${user.github}` : null,
  };
}
