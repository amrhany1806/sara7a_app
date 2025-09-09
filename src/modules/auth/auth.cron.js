import cron from "node-cron";

import { User } from "../../DB/models/user.model.js";

cron.schedule('0 0 * * *',async()=>{

const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

const userExist = await User.deleteMany({lastActiveAt:{$lt:cutoffDate}})


console.log(`[CRON] Deleted ${deleted.deletedCount} inactive users.`);

    
}


)