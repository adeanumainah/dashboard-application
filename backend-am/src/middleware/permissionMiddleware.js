import pool from "../config/db.js";

const permissionMiddleware = (namaFitur) => {
  return async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT 1
         FROM akses_user au
         JOIN hak_akses ha
           ON au.hak_akses_id = ha.id
         WHERE au.user_id = $1
           AND ha.nama_fitur = $2`,
        [req.user.id, namaFitur]
      );

      if (result.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: "Kamu tidak memiliki akses ke fitur ini",
        });
      }

      next();
    } catch (error) {
      console.error("Permission error:", error);

      return res.status(500).json({
        success: false,
        message: "Gagal memeriksa hak akses",
      });
    }
  };
};

export default permissionMiddleware;
