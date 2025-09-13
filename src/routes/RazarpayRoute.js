const express = require("express");
const { createOrderRoute,GetPaymentIdDetails, VerifyOrder } = require("../controllers/RazorpayController");
const router = express.Router();

router.post("/create-order", createOrderRoute);
router.get("/payment:/paymentId", GetPaymentIdDetails)
router.post("/verify-order",VerifyOrder)
module.exports = router;
