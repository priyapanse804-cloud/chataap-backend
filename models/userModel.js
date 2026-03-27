const mongoose=require("mongoose");
const bcrypt=require("bcrypt")
const userSchema=mongoose.Schema(
    {
        name:{type:String, require:true},
        email:{type:String, require:true, unique:true},
        password:{type:String, require:true},
        pic:{type:String, require:true, default:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCVk34DPmi_H0yY1SBbd61RJi4WfegVpcwGA&s"}
    },

    {
        timestamps:true
    }
)

userSchema.pre("save", async function (next) {
  this.password = await bcrypt.hash(this.password, 10);

});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
const User=mongoose.model("User",userSchema);
module.exports=User

