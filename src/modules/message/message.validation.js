import joi from "joi";
import { GeneralFields } from "../../middleware/validation.middleware.js";

export const messageSchema = joi.object({
    content: joi.string().min(3).max(1000),
    receiver: GeneralFields.objectId.required(),
    sender: GeneralFields.objectId,
}).required();


export const getMessageSchema = joi.object({
    id: GeneralFields.objectId.required()
})