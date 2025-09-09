import { Message } from "../../DB/models/message.model.js";
import cloudinary, { uploadFiles } from "../../utils/cloud/cloudinary.config.js";

export const sendMessage = async (req, res, next) => {

    const { content } = req.body;
    const { receiver } = req.params;

    const { files } = req;

const attachments =  await uploadFiles({files, options:{folder:`sara7a-app/${receiver}/message`}})
        await Message.create({
            content,
            receiver,
            attachments: attachments,
            sender: req.user?._id
        });

        return res.status(201).json({ message: "message sent successfully", success: true })
}


export const getMessage = async(req,res,next)=>{

    const {id} = req.params;

  const message =  await Message.findOne({_id:id, receiver:req.user._id},{},{populate:[{path:"receiver",select:"-password -createdAt -credentialsUpdatedAt -dob -updatedAt -_id"}]});

  if (!message) {
    throw new Error("error message not found",{cause:404});
    
  }

  return res.status(200).json({message:"done",success:true, data:{message}})
}

