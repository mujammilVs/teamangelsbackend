const { PrismaClient } = require("@prisma/client");
const generateReceiptCode = require("../utils/receiptHelper");

const prisma = new PrismaClient();

// Generate Receipt (for Razorpay or Admin)
const generateReceipt = async (req, res) => {
  try {
    const { donationId } = req.body;

    if (!donationId) {
      return res.status(400).json({ error: "Donation ID is required" });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: { receipt: true },
    });

    if (!donation) return res.status(404).json({ error: "Donation not found" });

    // If receipt already exists, return it
    if (donation.receipt) return res.json(donation.receipt);

    // Find last receipt number
    const lastReceipt = await prisma.receipt.findFirst({
      orderBy: { receiptNo: "desc" },
    });
    const nextSeq = lastReceipt ? lastReceipt.receiptNo + 1 : 1;

    // Generate receipt code
    const code = generateReceiptCode(new Date(), nextSeq);

    // Create new receipt
    const receipt = await prisma.receipt.create({
      data: {
        receiptNo: nextSeq,
        receiptCode: code,
        donationId: donation.id,
      },
    });

    return res.json(receipt);
  } catch (err) {
    console.error("Error generating receipt:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// const getAllReceipt  = async (req, res) => {
//   try {
//     const receipt = await prisma.receipt.findMany();
//     res.status(200).json(receipt);
//   } catch (error) {
//     res.status(500).json({ error: "Faild to fetch receipts " });
//   }
// };

const getLastReceiptDontaionId = async (req, res) => {
  try {
    const lastReceipt = await prisma.receipt.findMany({
      orderBy: {
        id: "desc", // latest by ID
      },
      take: 1, // only last one
    });

    res.status(200).json(lastReceipt[0]); // return single object
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch last receipt" });
  }
};

module.exports = { generateReceipt, getLastReceiptDontaionId };
