import pool from "../src/db/db.js";

async function seedInviteCodes() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invite_codes (
        code TEXT PRIMARY KEY,
        role TEXT NOT NULL CHECK (role IN ('owner', 'admin')),
        used BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    const codes = [
      { code: "ADMIN-2026", role: "admin" },
      { code: "OWNER-2026", role: "owner" },
    ];

    for (const { code, role } of codes) {
      await pool.query(
        `INSERT INTO invite_codes (code, role) VALUES ($1, $2)
         ON CONFLICT (code) DO NOTHING`,
        [code, role]
      );
    }

    console.log("✅ Invite codes table seeded");
  } catch (err) {
    console.error("❌ Invite code seed error:", err);
    process.exit(1);
  } finally {
    pool.end();
  }
}

seedInviteCodes();
