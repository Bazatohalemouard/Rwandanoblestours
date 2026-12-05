import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  // Vercel rejects request bodies above 4.5 MB, so keep the file below that.
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return cb(Object.assign(new Error("Only image files are allowed"), { status: 400 }));
    }
    cb(null, true);
  },
});

export const uploadImageMiddleware = upload.single("image");
