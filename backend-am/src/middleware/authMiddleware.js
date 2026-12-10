import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    // ambil token dari cookie
    const token = req.cookies.token;

    // klo token tidak tersedia
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Silakan login terlebih dahulu",
      });
    }

    // verifikasi token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // menyimpan identitas user ke request
    req.user = {
      id: decoded.userId,
      username: decoded.username,
    };

    // lanjutin ke endpoint berikutnya
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau sudah kedaluwarsa",
    });
  }
};

export default authMiddleware;