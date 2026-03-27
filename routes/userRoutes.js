const express=require("express")
const upload = require("../middleware/upload");
const { registerUser, loginUser, allUser } = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");

const router=express.Router()

router.post('/register',upload.single("pic"),registerUser)
router.post("/login", loginUser)
router.get("/",protect,allUser)
module.exports=router