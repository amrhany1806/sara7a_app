import multer, { diskStorage } from "multer";
import { nanoid } from "nanoid";
import fs from "fs";

export function fileUpload({ folder, allowedType = ["image/png", "image/jpeg"] } = {}) {

  const storage = diskStorage({
    destination: (req, file, cb) => {
      let dest = `uploads/${req.user._id}/${folder}`;
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      cb(null, dest)
    },
    filename: (req, file, cb) => {
      console.log({ file });
      cb(null, nanoid(5) + "_" + file.originalname)
    }
  })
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

fileUpload();