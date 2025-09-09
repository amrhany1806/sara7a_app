import { User } from "../../DB/models/user.model.js";
import jwt from "jsonwebtoken";
import { verfiyToken } from "../../utils/token/token.js";
import bcrypt from "bcrypt";
import fs from "fs";
import cloudinary, { deleteFolder, uploadFile } from "../../utils/cloud/cloudinary.config.js";
import { Token } from "../../DB/models/token.model.js";




export const deleteAccount = async (req, res, next) => {

 await  User.updateOne({_id:req.user._id},{DeletedAt:Date.now(),credentialsUpdatedAt:Date.now()})

await Token.deleteMany({user:req.user._id})

    return res.status(200).json({ message: "user deleted successfully", success: true, })

}



export const UploadProfilePicture = async (req, res, next) => {

    if (req.user.profilePic) {
        fs.unlinkSync(req.user.profilePic)
    }

    const userExist = await User.findByIdAndUpdate(req.user._id, { profilePic: req.file.path }, { new: true })

    if (!userExist) {
        throw new Error("user not found", { cause: 404 });

    }

    return res.status(200).json({ message: "profile picture uploaded successfully", success: true, data: userExist })

}

export const UploadProfilePictureCloud = async (req, res, next) => {
    const user = req.user;

    const file = req.file

    let uploadOptions = {folder: `sara7a-app/${user._id}/profile-pic`}

      if (user.profilePic && user.profilePic.public_id) {
            await cloudinary.uploader.destroy(user.profilePic.public_id);
        }

    const { secure_url, public_id } = await uploadFile({

        path:file.path,
        options:uploadOptions
})

    await User.updateOne({ _id: user._id }, { profilePic: { secure_url, public_id } })

    return res.status(200).json({ message: "image uploaded successfully", success: true, data: { secure_url, public_id } })

}

export const UpdatePassword = (async (req, res, next) => {

    const { id } = req.params;
    const { password } = req.body

    if (!password) {
        throw new Error("password is required");

    }

    const userExist = await User.findByIdAndUpdate(id, {
        password: bcrypt.hashSync(password, 10),

    }, { new: true })

    if (!userExist) {
        return res.status(404).json({ message: "user not found", success: false })

    }


    return res.status(200).json({ messsage: "password updated succesfully", success: true, data: userExist })

})


export const getProfile = async(req,res,next)=>{

 const user =  await User.findOne({_id:req.user._id},{},{populate:[{path:"messages"}]})

return res.status(200).json({message:"done",success:true,data:{user}})

}