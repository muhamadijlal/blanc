import { DEFAULT_SETTINGS } from "../../src/services/settings.service.js";

// INSERT IGNORE: nilai yang sudah kamu ubah lewat halaman Pengaturan tidak ditimpa saat seeder diulang.
export async function run(db) {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.query("INSERT IGNORE INTO settings (`key`, value) VALUES (?, ?)", [key, value]);
  }
  console.log(`  ${Object.keys(DEFAULT_SETTINGS).length} pengaturan awal`);
}
