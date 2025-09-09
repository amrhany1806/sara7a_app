export const generateOpt =(expireTime = + 15 * 60 *1000)=>{

 const otp = Math.floor(Math.random() * 900000 + 10000);
        const otpExpire = Date.now() + expireTime

        return {otp,otpExpire};
}