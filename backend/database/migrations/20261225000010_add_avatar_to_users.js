// Foto profil penulis: path gambar hasil unggahan, mis. "/uploads/ab12cd.jpg".
export async function up(db) {
  await db.query("ALTER TABLE users ADD COLUMN avatar VARCHAR(255) NULL AFTER github");
}

export async function down(db) {
  await db.query("ALTER TABLE users DROP COLUMN avatar");
}
