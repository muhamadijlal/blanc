// Thumbnail artikel: path gambar hasil unggahan, misalnya "/uploads/ab12cd.jpg".
export async function up(db) {
  await db.query("ALTER TABLE articles ADD COLUMN cover VARCHAR(255) NULL AFTER template");
}

export async function down(db) {
  await db.query("ALTER TABLE articles DROP COLUMN cover");
}
