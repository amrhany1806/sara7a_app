import express from "express";
import { bootstrap } from "./app.controller.js";
import "./modules/auth/auth.cron.js";
import { User } from "./DB/models/user.model.js";
import schedule from "node-schedule";
import dotenv from "dotenv";
import { deleteFolder } from "./utils/cloud/cloudinary.config.js";
import { Message } from "./DB/models/message.model.js";

dotenv.config({path:"./config/local.env"})

schedule.scheduleJob("1 1 19 * * *", async () => {

    const users = await User.find({
        DeletedAt: { $lte: Date.now() - 60 * 1000 }
    })

    for (const user of users) {

        if (user.profilePic?.public_id) {
            await deleteFolder(`sara7a-app/${user._id}`)
        }
    }

    await User.deleteMany({
        DeletedAt: { $lte: Date.now() - 60 * 1000 }
    })

  await Message.deleteMany({
        receiver:{$in:users.map((user)=> user._id)}
    })


    console.log("delete User");

})

const app = express();
const port = 3000;
bootstrap(app, express);
app.listen(port, () => {
    console.log("application is running on", port);

})


