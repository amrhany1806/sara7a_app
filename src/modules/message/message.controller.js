import { Router } from "express";
import { fileUpload } from '../../utils/multer/multer.cloud.js';
import { isValid} from "../../middleware/validation.middleware.js";
import { getMessageSchema, messageSchema } from "./message.validation.js";
import { getMessage, sendMessage } from "./message.service.js";
import { isAuthencated } from "../../middleware/auth.middleware.js";


const router = Router();


router.post("/:receiver", fileUpload().array("attachments",2), isValid(messageSchema), sendMessage);

router.post("/:receiver/sender",isAuthencated, fileUpload().array("attachments",2), isValid(messageSchema), sendMessage);

router.get("/:id",isAuthencated,isValid(getMessageSchema),getMessage)
export default router;