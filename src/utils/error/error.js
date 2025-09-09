import { Token } from "../../DB/models/token.model.js";
import { GenerateToken, verfiyToken } from "../token/token.js";
import fs from "fs";



export const asyncHandler = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch((error) => {
            next(error);
        })
    }
}

export const globalErrorHandler = async (err, req, res, next) => {
    if (req.file) {
        fs.unlinkSync(req.file.path)
    }

   try {
     if (err.message == "jwt expired") {

        const refreshToken = req.headers.refreshtoken;

        const payload = verfiyToken(refreshToken);

        const tokenExist = await Token.findOneAndDelete({ token: refreshToken, user: payload.id, type: "refresh" })
       
        if (!tokenExist) {
            throw new Error("invalid Refresh Token", { cause: 404 });

        }

        const Accesstoken = GenerateToken({ payload: { id: payload.id }, options: { expiresIn: "15m" } })

        const newrefreshToken = GenerateToken({ payload: { id: payload.id }, options: { expiresIn: "7d" } })

        await Token.create({ token: newrefreshToken, user: payload.id, type: "refresh" })

        return res.status(200).json({ message: "refresh token successfully", success: true, data: { Accesstoken,refreshToken, newrefreshToken } })


    }

    res.status(err.cause || 500).json({
        message: err.message,
        success: false,
        globalErrorHandler: true,
        stack: err.stack

    })
   } catch (error) {
    return res.status(err.cause||500).json({message:"server error",success:false, error:err.message})
   }
}