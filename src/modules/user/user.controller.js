import { Router } from "express";
import * as userRouter from "./user.service.js";
import { fileUpload } from "../../utils/multer/multer.local.js";
import { fileUpload as fileUploadCloud } from "../../utils/multer/multer.cloud.js";
import { fileValidation } from "../../middleware/file.validation.js";
import { isAuthencated } from "../../middleware/auth.middleware.js";
const router = Router();

router.delete("/", isAuthencated,userRouter.deleteAccount)
router.post("/upload-profile-picture",
isAuthencated, fileUpload({folder:"profile-picture"}).single("profile-picture"),
fileValidation(),
userRouter.UploadProfilePicture),

router.post("/upload-profile-cloud",isAuthencated,fileUploadCloud().single("profilePicture"),userRouter.UploadProfilePictureCloud)
router.patch("/UpdatePassword/:id",userRouter.UpdatePassword)


router.get("/",isAuthencated,userRouter.getProfile)
export default router;