import { model ,Schema} from "mongoose";
const schema = new Schema({
    firstName:{
        type:String,
        required:true,
        trim:true,
        lowercase:true
    },
    LastName:{
        type:String,
        required:true,
        trim:true,
        lowercase:true
    },email:{
        type:String,
        required:function() {
            if (this.phoneNumber) {
                return false;
            }
        },
        trim:true,
        lowercase:true,
        // unique:true
    },password:{
        type:String,
        required:function () {
            if (this.userAgent == "google") {
                return false;
            }
            return true;
        },
        trim:true
    },
    phoneNumber:{
        type:String,
        required:function() {
            if (this.email) {
                return false
            }
        },
        // unique:true
    },
    dob:{
        type:Date,
        required: function () {
    return this.userAgent !== "google";
  }
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    userAgent:{
        type:String,
        enum:["local","google"],
        default:"local"
    },
    otp:{
        type:String
    },
    otpExpire:{
        type:Date,
    },
    profilePic:{
        secure_url:String,
        public_id:String
        
    },
    credentialsUpdatedAt:{
        type:Date,
        default: Date.now(),
    },
     DeletedAt: {
   type:Date
  }
},{timestamps:true,toObject:{virtuals:true},toJSON:{virtuals:true}})

schema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.LastName}`;
});

schema.virtual("fullName").set(function (value) {
    const [firstName,LastName ] = value.split(" ");
    this.firstName = firstName;
    this.LastName = LastName;
});

schema.virtual("age").get(function() {
    return new Date().getFullYear()- new Date(this.dob).getFullYear();
})

schema.virtual("messages",{
    ref:"Message",
    localField:"_id",
    foreignField:"receiver"
})


   export const User = model("User",schema)