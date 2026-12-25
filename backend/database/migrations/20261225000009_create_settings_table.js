// Pengaturan blog dalam bentuk key -> value (nama blog, bio, SEO, interval autosave, slot iklan, dst).
export async function up(db) {
  await db.query(`
    CREATE TABLE settings (
      \`key\`      VARCHAR(64) NOT NULL PRIMARY KEY,
      value      TEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function down(db) {
  await db.query("DROP TABLE IF EXISTS settings");
}
