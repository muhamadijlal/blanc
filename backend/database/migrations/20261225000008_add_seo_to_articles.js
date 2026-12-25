// Judul dan deskripsi SEO (untuk mesin pencari / pratinjau saat dibagikan).
export async function up(db) {
  await db.query(`
    ALTER TABLE articles
      ADD COLUMN seo_title VARCHAR(255) NOT NULL DEFAULT '' AFTER cover,
      ADD COLUMN seo_desc  VARCHAR(500) NOT NULL DEFAULT '' AFTER seo_title
  `);
}

export async function down(db) {
  await db.query("ALTER TABLE articles DROP COLUMN seo_title, DROP COLUMN seo_desc");
}
