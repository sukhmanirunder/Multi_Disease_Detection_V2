const mongoose=require('mongoose')
const userSchema=new mongoose.Schema(
    {
        name :{
            type:String,
            required:[true,'Name is required'],
            trim:true,
            minlength:2,
            maxlength:50
        },
        email:{
            type:String,
            required:[true,'Email is required'],
            unique:true,
            lowercase:true,
            trim:true
        },
        password:{
            type:String,
            required:[true,"Password is required"],
            minlength:6

        },
        age: { type: Number, default: null },
        gender: { type: String, enum: ["Male", "Female", "Other"], default: null },
        height: { type: Number, default: null }, // in cm
        weight: { type: Number, default: null }, // in kg
        bmi: { type: Number, default: null },
        isProfileComplete: { type: Boolean, default: false }

    },
    {
        timestamps:true
    }
);

module.exports= mongoose.model("User",userSchema);
