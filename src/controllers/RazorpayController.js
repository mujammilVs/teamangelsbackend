const Razorpay = require("razorpay");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const crypto = require("crypto");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID, // fallback for testing
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrderRoute = async (req, res) => {
  const { amount, currency } = req.body;

  // Validate input
  if (!amount || isNaN(amount)) {
    return res.status(400).json({ error: "Invalid amount" });
  }

  const options = {
    amount: Number(amount) * 100, // Convert to paise
    currency: currency || "INR",
    receipt: `receipt_${Date.now()}`,
    payment_capture: 1,
  };

  try {
    const response = await razorpay.orders.create(options);

    res.json({
      order_id: response.id,
      currency: response.currency,
      amount: response.amount,
    });
  } catch (error) {
    console.error("Razorpay error:", error);
    res.status(500).json({
      error: error.message || "Failed to create order",
      details: error.error ? error.error.description : null,
    });
  }
};


const VerifyOrder = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      donationId, // This should be passed from frontend
    } = req.body;

    // 1. Verify the payment signature first
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    // 2. Check payment status with Razorpay API
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (payment.status !== "captured") {
      return res.status(400).json({ error: "Payment not captured" });
    }

    // 3. Update donation record in database
    const updatedDonation = await prisma.donation.update({
      where: {
        id: parseInt(donationId), // Use the donation ID from frontend
      },
      data: {
        paymentStatus: "SUCCESS",
        razorpayPaymentId: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
        updatedAt: new Date(),
      },
      include: {
        user: true, // Include user details if needed for receipt
      },
    });

    // 4. Return success response
    res.json({
      success: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      donation: updatedDonation,
      paymentStatus: payment.status,
      amount: payment.amount / 100, // Convert from paise to INR
    });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({
      error: "Payment verification failed",
      details: process.env.NODE_ENV === "development" ? error.message : null,
    });
  }
};

// PAYMENT GET ID
const GetPaymentIdDetails = async (req, res) => {
  const { paymentId } = req.params;
  try {
    const payment = await razorpay.payments.fetch(paymentId);

    if (!payment) {
      return res.status(500).json("Error at razorpay loading");
    }
    res.json({
      status: payment.status,
      method: payment.method,
      currency: payment.currency,
      amount: payment.amount,
    });
  } catch (error) {
    console.log("Something went wrong", error);
    return res.status(500).json("Error at razorpay loading");
  }
};

module.exports = { createOrderRoute, GetPaymentIdDetails, VerifyOrder };
