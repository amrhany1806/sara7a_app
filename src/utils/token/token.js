import jwt from "jsonwebtoken";


export const verfiyToken = (token, secretKey = "jfidjfsjfskenmdskjf") => {

    return jwt.verify(token, secretKey)

}


export const GenerateToken =({
    payload,
    secretKey = "jfidjfsjfskenmdskjf",
    options = {expiresIn:"15m"},

})=>{
    return jwt.sign(payload,secretKey,options)
}