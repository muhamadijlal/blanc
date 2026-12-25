// Username GitHub penulis. Dipakai untuk tautan di halaman Tentang dan kartu penulis.
export async function up(db) {
  await db.query("ALTER TABLE users ADD COLUMN github VARCHAR(100) NULL AFTER email");
}

export async function down(db) {
  await db.query("ALTER TABLE users DROP COLUMN github");
}
