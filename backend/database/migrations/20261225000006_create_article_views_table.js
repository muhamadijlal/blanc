// Satu baris = satu pengunjung yang membuka satu artikel pada satu hari.
// visitor_hash adalah hash dari IP + browser, jadi IP asli tidak disimpan.
export async function up(db) {
  await db.query(`
    CREATE TABLE article_views (
      id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      article_id   INT UNSIGNED NOT NULL,
      visitor_hash CHAR(64) NOT NULL,
      viewed_on    DATE NOT NULL,
      created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_article_views_visit (article_id, visitor_hash, viewed_on),
      INDEX idx_article_views_date (viewed_on),
      CONSTRAINT fk_article_views_article FOREIGN KEY (article_id)
        REFERENCES articles (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function down(db) {
  await db.query("DROP TABLE IF EXISTS article_views");
}
