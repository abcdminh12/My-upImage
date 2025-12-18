// server.js
require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");
const streamifier = require("streamifier"); // Cần để upload từ buffer

const app = express();
const port = 3000;

// Cấu hình CORS để Frontend gọi được API
app.use(cors());

// --- CẤU HÌNH CLOUDINARY (THAY THÔNG TIN CỦA BẠN VÀO ĐÂY) ---
cloudinary.config({
  cloud_name: "tên_cloud_của_bạn",
  api_key: "api_key_của_bạn",
  api_secret: "api_secret_của_bạn",
});

// Cấu hình Multer (Lưu file vào RAM tạm thời thay vì ổ cứng để upload nhanh hơn)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// API Upload
app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Không có file nào được gửi lên" });
  }

  // Hàm upload stream lên Cloudinary
  const uploadStream = cloudinary.uploader.upload_stream(
    {
      folder: "upload_master", // Tên thư mục trên Cloudinary
      resource_type: "auto",
    },
    (error, result) => {
      if (error) {
        return res.status(500).json({ error: "Lỗi upload lên Cloudinary" });
      }

      // Trả về các định dạng link chuẩn theo yêu cầu của bạn
      res.json({
        success: true,
        view: result.secure_url, // Link xem
        direct: result.secure_url, // Link trực tiếp (Cloudinary giống nhau)
        fileName: req.file.originalname,
      });
    }
  );

  // Bơm dữ liệu file từ RAM vào luồng upload
  streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
});

app.listen(port, () => {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});
