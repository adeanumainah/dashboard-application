import pool from "../config/db.js";
import argon2 from "argon2";

const users = [
  {
    username: "superadmin",
    password: "Admin123!",
    full_name: "Super Admin",
    permissions: [
      "dashboard_chart",
      "dashboard_table",
      "component_library",
      "user_management",
    ],
    offices: ["Jakarta", "Surabaya"],
  },
  {
    username: "user2",
    password: "User2123!",
    full_name: "User Jakarta",
    permissions: ["dashboard_chart"],
    offices: ["Jakarta"],
  },
  {
    username: "user3",
    password: "User3123!",
    full_name: "User Surabaya",
    permissions: ["dashboard_table"],
    offices: ["Surabaya"],
  },
  {
    username: "user4",
    password: "User4123!",
    full_name: "User Dashboard",
    permissions: [
      "dashboard_chart",
      "dashboard_table",
      "component_library",
    ],
    offices: ["Jakarta", "Surabaya"],
  },
];

const permissions = [
  {
    nama_fitur: "dashboard_chart",
    deskripsi: "Akses grafik dashboard",
  },
  {
    nama_fitur: "dashboard_table",
    deskripsi: "Akses tabel transaksi dashboard",
  },
  {
    nama_fitur: "component_library",
    deskripsi: "Akses component library",
  },
  {
    nama_fitur: "user_management",
    deskripsi: "Akses pengelolaan user",
  },
];

const offices = ["Jakarta", "Surabaya"];

async function seedUsers() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // buat data kantor
    for (const office of offices) {
      await client.query(
        `INSERT INTO kantor (nama_kantor)
         VALUES ($1)
         ON CONFLICT (nama_kantor) DO NOTHING`,
        [office]
      );
    }

    // buat daftar permission
    for (const permission of permissions) {
      await client.query(
        `INSERT INTO hak_akses (nama_fitur, deskripsi)
         VALUES ($1, $2)
         ON CONFLICT (nama_fitur) DO NOTHING`,
        [permission.nama_fitur, permission.deskripsi]
      );
    }

    // buat user dan relasi permission serta kantor
    for (const user of users) {
      const passwordHash = await argon2.hash(user.password);

      await client.query(
        `INSERT INTO users (username, password_hash, full_name)
         VALUES ($1, $2, $3)
         ON CONFLICT (username) DO NOTHING`,
        [user.username, passwordHash, user.full_name]
      );

      const userResult = await client.query(
        `SELECT id FROM users WHERE username = $1`,
        [user.username]
      );

      const userId = userResult.rows[0].id;

      // assign permission ke user
      for (const permission of user.permissions) {
        const permissionResult = await client.query(
          `SELECT id FROM hak_akses WHERE nama_fitur = $1`,
          [permission]
        );

        await client.query(
          `INSERT INTO akses_user (user_id, hak_akses_id)
           VALUES ($1, $2)
           ON CONFLICT (user_id, hak_akses_id) DO NOTHING`,
          [userId, permissionResult.rows[0].id]
        );
      }

      // assign kantor ke user
      for (const office of user.offices) {
        const officeResult = await client.query(
          `SELECT id FROM kantor WHERE nama_kantor = $1`,
          [office]
        );

        await client.query(
          `INSERT INTO kantor_user (user_id, kantor_id)
           VALUES ($1, $2)
           ON CONFLICT (user_id, kantor_id) DO NOTHING`,
          [userId, officeResult.rows[0].id]
        );
      }
    }

    await client.query("COMMIT");

    console.log("Seed berhasil!");
    console.log("4 akun, permission, dan relasi kantor berhasil diproses.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedUsers();
