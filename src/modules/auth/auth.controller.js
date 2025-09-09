import { Router } from "express";
import * as authSrveice from "./auth.service.js";
import { asyncHandler } from "../../utils/error/error.js";
import { isValid } from "../../middleware/validation.middleware.js";
import { registerSchema, resetPasswordSchema } from "./auth.validation.js";
import { fileUpload } from "../../utils/multer/multer.local.js";
import { isAuthencated} from "../../middleware/auth.middleware.js";


const router = Router();
router.post("/register",fileUpload().none(),isValid(registerSchema), asyncHandler( authSrveice.register))
router.post("/login", asyncHandler(authSrveice.login))
router.post("/verfiyAccount",asyncHandler (authSrveice.verfiyotp))
router.post("/resend-otp",asyncHandler( authSrveice.resendOtp))
router.post("/google-login", asyncHandler(authSrveice.googleLogin))
router.patch("/resetPassword",isValid(resetPasswordSchema),asyncHandler(authSrveice.resetPassword))
router.post("/refreshToken",asyncHandler(authSrveice.refresh))
router.post("/logout" , isAuthencated, authSrveice.logOut)
export default router;