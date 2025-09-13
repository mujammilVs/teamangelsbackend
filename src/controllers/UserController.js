const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const { z } = require("zod");
const { PrismaClient } = require("@prisma/client");
const transporter = require("../helpers/nodemailer");
const generateOTP = require("../utils/generateOTP");

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "vlacksolutions";

const Register = async (req, res) => {
  const { name, email, password, role, secretKey } = req.body;
  try {
    if (role === "Admin" && secretKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(403).json({ error: "Invalid Secret Key" });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(400).json({ error: "User already exits" });
    }
    const hashedpassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedpassword,
        role: role === "Admin" ? "Admin" : "User", // Map role to enum
      },
    });
    res.status(201).json({ message: "User Created Successfully", user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    console.error("Error during sign-up:", error);
    res.status(500).json({ error: "Sign up faild" });
  }
};

const SignIn = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ status: 404, error: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ status: 401, error: "Invalid Credentials" });
    }
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );
    return res.status(200).json({
      message: "Login Successfully ",
      token: token,
      email: user.email,
      name: user.name,
      role: user.role,
      userId: user.id,
    });
  } catch (error) {
    console.error("Login eroor", error);
    return res.status(500).json({ status: 500, error: "Login faild" });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: "Faild to fetch users" });
  }
};

const UserDetails = async (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

const SendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { email },
      data: { otp, otpExpiry: expiry },
    });

    const mailOptions = {
      from: `"Sankari Peetam" <${process.env.EMAIL_USER}>`, // branding
      to: email,
      subject: "Your Password Reset OTP",
      text: `Your OTP is ${otp}. It will expire in 15 minutes.`,
      html: `<h2>Password Reset OTP</h2>
             <p>Your OTP is: <b>${otp}</b></p>
             <p>This OTP will expire in 15 minutes.</p>`,
    };

    await transporter.sendMail(mailOptions); // ✅ await ensures errors are caught
    return res.status(200).json({ status: 200, message: "OTP sent to email" });
  } catch (error) {
    return res.status(500).json({ error });
  }
};

const VerifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  try {
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.otp !== otp || user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    res.status(200).json({
      status: 200,
      message: "OTP verified successfully",
      email: user.email,
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const ResetPassword = async (req, res) => {
  const { email, otp, newpassword,  } = req.body;

  try {
    

    // 2. find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // 3. validate otp
    if (user.otp !== otp || user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    // 4. hash password
    const hashedPassword = await bcrypt.hash(newpassword, 10); // 10 = salt rounds

    // 5. update db
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword, otp: null, otpExpiry: null },
    });

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("ResetPassword error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


module.exports = {
  Register,
  SignIn,
  UserDetails,
  SendOTP,
  VerifyOTP,
  ResetPassword,
  getUsers,
};
