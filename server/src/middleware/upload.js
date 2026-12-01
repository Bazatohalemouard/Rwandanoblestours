import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return cb(Object.assign(new Error("Only image files are allowed"), { status: 400 }));
    }
    cb(null, true);
  },
});

export const uploadImageMiddleware = upload.single("image");
