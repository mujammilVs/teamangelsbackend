const express = require("express");
const router = express.Router();
const {
  Register,
  SignIn,
  UserDetails,
  SendOTP,
  VerifyOTP,
  ResetPassword,
  forgotPassword,
  resetPassword,
  getUsers,
} = require("../controllers/UserController");

router.post("/signup", Register);
router.post("/login", SignIn);
router.get("/me", UserDetails);

router.get("/", getUsers);

router.post("/forgot-password", SendOTP);
router.post("/verifyotp", VerifyOTP);
router.post("/reset-password", ResetPassword);

module.exports = router;
