import pool from "../config/db.js";
import argon2 from "argon2";

// nampilin semua user beserta hak ases dan kantor
export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id,
        u.username,
        u.full_name,
        COALESCE(
          ARRAY_AGG(DISTINCT ha.nama_fitur)
          FILTER (WHERE ha.nama_fitur IS NOT NULL),
          '{}'
        ) AS permissions,
        COALESCE(
          ARRAY_AGG(DISTINCT k.nama_kantor)
          FILTER (WHERE k.nama_kantor IS NOT NULL),
          '{}'
        ) AS offices
      FROM users u
      LEFT JOIN akses_user au ON u.id = au.user_id
      LEFT JOIN hak_akses ha ON au.hak_akses_id = ha.id
      LEFT JOIN kantor_user ku ON u.id = ku.user_id
      LEFT JOIN kantor k ON ku.kantor_id = k.id
      GROUP BY u.id
      ORDER BY u.id
    `);

    return res.status(200).json({
      success: true,
      message: "Daftar user berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil daftar user",
    });
  }
};

export const createUser = async (req, res) => {
  const { username, full_name, password, permissions, offices } = req.body;

  if (
    !username?.trim() ||
    !full_name?.trim() ||
    !password ||
    !Array.isArray(permissions) ||
    !Array.isArray(offices)
  ) {
    return res.status(400).json({
      success: false,
      message: "Data user belum lengkap atau tidak valid",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password minimal 8 karakter",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // mastiin username belum digunakan
    const existingUser = await client.query(
      "SELECT id FROM users WHERE username = $1",
      [username.trim()]
    );

    if (existingUser.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "Username sudah digunakan",
      });
    }

    // hash password sebelum disimpan
    const passwordHash = await argon2.hash(password);

    const userResult = await client.query(
      `INSERT INTO users (username, full_name, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, full_name`,
      [username.trim(), full_name.trim(), passwordHash]
    );

    const newUserId = userResult.rows[0].id;

    // simpan hak akses user
    for (const permission of permissions) {
      const permissionResult = await client.query(
        "SELECT id FROM hak_akses WHERE nama_fitur = $1",
        [permission]
      );

      if (permissionResult.rows.length === 0) {
        throw new Error(`Permission tidak dikenal: ${permission}`);
      }

      await client.query(
        `INSERT INTO akses_user (user_id, hak_akses_id)
         VALUES ($1, $2)`,
        [newUserId, permissionResult.rows[0].id]
      );
    }

    // simpan kantor yang boleh diakses user
    for (const office of offices) {
      const officeResult = await client.query(
        "SELECT id FROM kantor WHERE nama_kantor = $1",
        [office]
      );

      if (officeResult.rows.length === 0) {
        throw new Error(`Kantor tidak dikenal: ${office}`);
      }

      await client.query(
        `INSERT INTO kantor_user (user_id, kantor_id)
         VALUES ($1, $2)`,
        [newUserId, officeResult.rows[0].id]
      );
    }

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "User berhasil ditambahkan",
      data: userResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create user error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan user",
    });
  } finally {
    client.release();
  }
};


export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, full_name, password, permissions, offices } = req.body;

  if (
    !username?.trim() ||
    !full_name?.trim() ||
    !Array.isArray(permissions) ||
    !Array.isArray(offices)
  ) {
    return res.status(400).json({
      success: false,
      message: "Data user belum lengkap atau tidak valid",
    });
  }

  if (password && password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password minimal 8 karakter",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // mastiin user yang mau diedit tuh ada
    const existingUser = await client.query(
      "SELECT id FROM users WHERE id = $1",
      [id]
    );

    if (existingUser.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    // mastiin username ga dipake user lain
    const duplicateUsername = await client.query(
      "SELECT id FROM users WHERE username = $1 AND id != $2",
      [username.trim(), id]
    );

    if (duplicateUsername.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "Username sudah digunakan",
      });
    }

    // update informasi user
    if (password) {
      const passwordHash = await argon2.hash(password);

      await client.query(
        `UPDATE users
         SET username = $1, full_name = $2, password_hash = $3
         WHERE id = $4`,
        [username.trim(), full_name.trim(), passwordHash, id]
      );
    } else {
      await client.query(
        `UPDATE users
         SET username = $1, full_name = $2
         WHERE id = $3`,
        [username.trim(), full_name.trim(), id]
      );
    }

    // hapus permission lama
    await client.query(
      "DELETE FROM akses_user WHERE user_id = $1",
      [id]
    );

    // masukkan permission terbaru
    for (const permission of [...new Set(permissions)]) {
      const result = await client.query(
        "SELECT id FROM hak_akses WHERE nama_fitur = $1",
        [permission]
      );

      if (result.rows.length === 0) {
        throw new Error(`Permission tidak dikenal: ${permission}`);
      }

      await client.query(
        `INSERT INTO akses_user (user_id, hak_akses_id)
         VALUES ($1, $2)`,
        [id, result.rows[0].id]
      );
    }

    // hapus kantor lama
    await client.query(
      "DELETE FROM kantor_user WHERE user_id = $1",
      [id]
    );

    // masukkan kantor terbaru
    for (const office of [...new Set(offices)]) {
      const result = await client.query(
        "SELECT id FROM kantor WHERE nama_kantor = $1",
        [office]
      );

      if (result.rows.length === 0) {
        throw new Error(`Kantor tidak dikenal: ${office}`);
      }

      await client.query(
        `INSERT INTO kantor_user (user_id, kantor_id)
         VALUES ($1, $2)`,
        [id, result.rows[0].id]
      );
    }

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "User berhasil diperbarui",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui user",
    });
  } finally {
    client.release();
  }
};


export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, username",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User berhasil dihapus",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus user",
    });
  }
};


