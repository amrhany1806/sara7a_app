import joi from "joi";

export const isValid = (schema)=>{
    return (req,res,next)=>{

let data = {...req.body, ...req.params, ...req.query}
    
    const { error } = schema.validate(data, { abortEarly: false })

    if (error) {
        let errorMessages = error.details.map(err=>{return err.message})
        errorMessages = errorMessages.join(", ")
        throw new Error(errorMessages, { cause: 400 });

    }

    next();


}
}


export const GeneralFields = {

    email:joi.string().email({tlds:{allow:["com"]}}),
    phoneNumber:joi.string().length(11),
    password:joi.string().min(8),
    name:joi.string().min(3).max(30),
    dob:joi.date(),
    otp: joi.string().length(6),
    rePassword:(ref)=>joi.string().min(8).valid(joi.ref(ref)),
    objectId:joi.string().hex().length(24)
}
