import pool from "../config/db.js";

// ambil data buat chart
export const getDashboardChart = async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // atur user ID buat RLS
    await client.query(
      "SELECT set_config('app.user_id', $1, true)",
      [String(req.user.id)]
    );

    // mengelompokkan jumlah data berdasarkan kantor dan kategori
    const result = await client.query(`
      SELECT
        k.nama_kantor,
        d.kategori,
        SUM(d.jumlah) AS total
      FROM data_dashboard d
      JOIN kantor k ON d.kantor_id = k.id
      GROUP BY k.nama_kantor, d.kategori
      ORDER BY k.nama_kantor, d.kategori
    `);

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Dashboard chart berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Get dashboard chart error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data chart",
    });
  } finally {
    client.release();
  }
};


// ambil data buat tabel
export const getDashboardTable = async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // atur user ID buat RLS
    await client.query(
      "SELECT set_config('app.user_id', $1, true)",
      [String(req.user.id)]
    );

    // ambil semua baris yang diizinkan RLS
    const result = await client.query(`
      SELECT
        d.id,
        k.nama_kantor,
        d.kategori,
        d.jumlah,
        d.tanggal
      FROM data_dashboard d
      JOIN kantor k ON d.kantor_id = k.id
      ORDER BY d.tanggal DESC, d.id DESC
    `);

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Dashboard table berhasil diambil",
      data: result.rows,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Get dashboard table error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data tabel",
    });
  } finally {
    client.release();
  }
};

