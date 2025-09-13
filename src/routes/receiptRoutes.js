const  { generateReceipt,getLastReceiptDontaionId } = require("../controllers/receiptController");

const express = require("express");

const router = express.Router();

// POST /api/receipts/generate
router.post("/generate", generateReceipt);
router.get("/lastdonationid", getLastReceiptDontaionId);


module.exports = router;
