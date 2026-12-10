import pool from "../config/db.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // validasi input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username dan password wajib diisi",
      });
    }

    // cari user berdasarkan username
    const result = await pool.query(
      `SELECT id, username, password_hash, full_name
       FROM users
       WHERE username = $1`,
      [username]
    );

    // klo username nya ga ketemu
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }

    const user = result.rows[0];

    // cek pw pke argon2
    const passwordValid = await argon2.verify(
      user.password_hash,
      password
    );

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }

    // buat jwt
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // simpen token dalam HTTP cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};


export const getMe = async (req, res) => {
  try {
    // ambil informasi user
    const userResult = await pool.query(
      `SELECT id, username, full_name
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    // ambil permission user
    const permissionResult = await pool.query(
      `SELECT ha.nama_fitur
       FROM akses_user au
       JOIN hak_akses ha ON au.hak_akses_id = ha.id
       WHERE au.user_id = $1`,
      [req.user.id]
    );

    const user = {
      ...userResult.rows[0],
      permissions: permissionResult.rows.map(
        (item) => item.nama_fitur
      ),
    };

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};



export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logout berhasil",
  });
};

