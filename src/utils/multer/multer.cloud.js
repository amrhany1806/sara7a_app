import multer, { diskStorage } from "multer";

export function fileUpload({ allowedType = ["image/png", "image/jpeg"] } = {}) {

  const storage = diskStorage({})
  const fileFilter = (req, file, cb) => {
    if (allowedType.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error("invalid file format"), { cause: 400 });

    }

  }
  return multer({
    fileFilter, storage, limits: {
      fileSize: 4 * 1024 * 1024
    }
  })
}

