import { User } from "../../DB/models/user.model.js";
import { sendMail } from "../../utils/email/email.js";
import { generateOpt } from "../../utils/otp/otp.js";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { comparePassword, hashPassword } from "../../utils/hash/hash.js";
import { Token } from "../../DB/models/token.model.js";
import { GenerateToken } from "../../utils/token/token.js";


export const register = (async (req, res, next) => {


    const { fullName, email, password, phoneNumber, dob } = req.body;

    const userExist = await User.findOne({
        $or: [
            {
                $and: [
                    { email: { $ne: null } },
                    { email: { $exists: true } },
                    { email: email },
                ]
            },
            {
                $and: [
                    { phoneNumber: { $ne: null } },
                    { phoneNumber: { $exists: true } },
                    { phoneNumber: phoneNumber }
                ]
            }
        ]
    })

    if (userExist) {
        throw new Error("user already exist", { cause: 409 });


    }


    const user = new User({
        fullName,
        email,
        password: hashPassword(password),
        phoneNumber,
        dob
    });


    const otp = Math.floor(Math.random() * 900000 + 10000);
    const otpExpire = Date.now() + 60 * 60 * 1000;


    user.otp = otp;

    user.otpExpire = otpExpire

    if (email) {
        await sendMail({
            to: email,
            subject: "verfiy your account",
            html: `<p>your otp to verfiy your account is ${otp} <p>`
        })
    }



    const createdUser = await user.save()

    return res.status(201).json({ message: "user created successfully", success: true, data: createdUser })

})

export const resendOtp = (async (req, res, next) => {



    const { email } = req.body;

    const { otp, otpExpire } = generateOpt();


    const userExist = await User.findOneAndUpdate({ email }, { otp, otpExpire })

    if (!userExist) {
        throw new Error("user Not Found", { cause: 404 });

    }

    await sendMail({
        to: email,
        subject: "re-send",
        html: `<p>your otp to verfiy your account ${otp}</p>`
    })



    return res.status(200).json({ message: "otp re-sent successfully", success: true })

})

export const verfiyotp = (async (req, res, next) => {


    const { otp, email } = req.body

    const userExist = await User.findOne({
        email,
        otp,
        otpExpire: { $gt: Date.now() }
    })

    if (!userExist) {
        throw new Error("Invaild otp", { cause: 401 });

    }

    userExist.isVerified = true;

    userExist.otp = undefined;

    userExist.otpExpire = undefined;

    await userExist.save();

    return res.status(200).json({ message: "User verified successfully", success: true })

})


export const googleLogin = (async (req, res, next) => {


    const { idToken } = req.body;

    const client = new OAuth2Client("1015393224401-s72lschn9ggnduqmhodvhs7q8hr2937u.apps.googleusercontent.com")

    const ticket = await client.verifyIdToken({ idToken })

    const payload = ticket.getPayload();

    let userExist = await User.findOne({ email: payload.email });

    if (!userExist) {
        userExist = await User.create({

            fullName: payload.name,
            email: payload.email,
            phoneNumber: payload.phone,
            userAgent: "google",
            isVerified: true
        })

    }


    const token = jwt.sign({ id: userExist._id, name: userExist.fullName }, "jfidjfsjfskenmdskjf", { expiresIn: "15m" })
    const refreshToken = jwt.sign({ id: userExist._id }, "jfidjfsjfskenmdskjf", { expiresIn: "30d" })

    userExist.lastActiveAt = new Date();
    await userExist.save();

    return res.status(200).json({ message: "user login successfully", success: true, data: { token, refreshToken } })
})

export const login = (async (req, res, next) => {


    const { email, phoneNumber, password } = req.body;

    const userExist = await User.findOne({
        $or: [
            {
                $and: [
                    { email: { $ne: null } },
                    { email: { $exists: true } },
                    { email: email }
                ],
            },
            {
                $and: [
                    { phoneNumber: { $ne: null } },
                    { phoneNumber: { $exists: true } },
                    { phoneNumber: phoneNumber }
                ]
            }
        ]
    });

    if (!userExist) {
        return res.status(404).json({ message: "wrong password or email", success: false })
    }

    if (userExist.isVerified == false) {
        throw new Error("verfiy account first", { cause: 400 });

    }
    const match = comparePassword(password, userExist.password)

    if (!match) {
        return res.status(404).json({ message: "wrong password or email", success: false })
    }

    if (userExist.DeletedAt) {

        userExist.DeletedAt = undefined;
        await userExist.save()

    }

    const Accesstoken = GenerateToken({ payload: { id: userExist._id }, options: { expiresIn: "15m" } })

    const refreshToken = GenerateToken({ payload: { id: userExist._id }, options: { expiresIn: "7d" } })

    await Token.create({ token: refreshToken, user: userExist._id, type: "refresh" })

    await userExist.save();

    return res.status(200).json({ message: "login done successfully", success: true, data: { Accesstoken, refreshToken } })

})


export const resetPassword = (async (req, res, next) => {

    const { email, otp, newPassword } = req.body;

    const userExist = await User.findOne({ email })

    if (!userExist) {
        throw new Error("user is not exist", { cause: 404 });

    }

    if (userExist.otp !== otp) {
        throw new Error("invalid otp", { cause: 401 });

    }

    if (userExist.otpExpire < Date.now()) {

        throw new Error("otp is expired", { cause: 400 });


    }

    userExist.otp = undefined;
    userExist.otpExpire = undefined;

    userExist.password = hashPassword(newPassword);

    userExist.credentialsUpdatedAt = Date.now();

    await userExist.save();

    await Token.deleteMany(({ user: userExist.id, type: "refresh" }))

    return res.status(200).json({ message: "password updated successfully", success: true });

})

export const logOut = (async (req, res, next) => {

    const token = req.headers.authorization;

    await Token.create({ token, user: req.user._id });

    return res.status(200).json({ message: "user logedout successfully", success: true })
})