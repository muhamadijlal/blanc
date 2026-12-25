import bcrypt from "bcryptjs";

// Akun admin awal. Kata sandi di-hash dulu sebelum disimpan.
// Ganti nilainya di sini sebelum deploy, lalu jalankan ulang `npm run db:seed`.
const admin = {
  name: "haidarijlal",
  email: "demo@blanc.id",
  github: "muhamadijlal", // username GitHub, tampil di halaman Tentang
  password: "blanc123",
};

export async function run(db) {
  const passwordHash = await bcrypt.hash(admin.password, 10);
  await db.query(
    `INSERT INTO users (name, email, github, password_hash) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), github = VALUES(github), password_hash = VALUES(password_hash)`,
    [admin.name, admin.email, admin.github, passwordHash],
  );
  console.log(`  admin: ${admin.email}`);
}
