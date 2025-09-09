import joi from "joi";
import { GeneralFields } from "../../middleware/validation.middleware.js";

export const registerSchema =  joi.object({
        fullName: GeneralFields.name.required(),
        email: GeneralFields.email.required(),
        password: GeneralFields.password.required(),
        rePassword:GeneralFields.rePassword("password"),
        phoneNumber:  GeneralFields.phoneNumber,
        dob: GeneralFields.dob

    }).or("email","phoneNumber").required()


    export const loginSchema = joi.object({
        email: GeneralFields.email.required(),
        phoneNumber: GeneralFields.phoneNumber,
        password: GeneralFields.password.required(),
    }) .or("email","phoneNumber").required()

    export const resetPasswordSchema = joi.object({
       email: GeneralFields.email.required(),
        otp:GeneralFields.otp.required(),
        newPassword: GeneralFields.password.required(),
        rePassword:GeneralFields.rePassword("newPassword").required()
    }).required()