const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();


const handleDonation = async (req, res) => {
  const {
    userId,
    amount,
    currency,
    donationDetails: {
      category,
      name: donorName,
      email: donorEmail,
      phone: donorPhone,
      message,
      pancard,
    },
  } = req.body;

  try {
    // Validate required fields
    if (
      !userId ||
      !amount ||
      !category ||
      !donorName ||
      !donorEmail ||
      !donorPhone
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const donation = await prisma.donation.create({
      data: {
        user: { connect: { id: parseInt(userId) } }, // Ensure userId is an integer
        amount: parseFloat(amount),
        currency: currency || "INR", // Use provided currency or default to INR
        category,
        donorName,
        donorEmail,
        donorPhone,
        message: message || null,
        pancard: pancard || null,
        paymentStatus: "PENDING",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: {
        user: true,
      },
    });

    // return res.status(201).json(donation);
    res.status(201).json({
      success: true,
      donationId: donation.id, // Important for verification
      donation,
    });
  } catch (error) {
    console.error("Error creating donation:", error);
    return res.status(500).json({
      error: "Failed to create donation",
      details: error.message,
    });
  }
};

const getUserDonations = async (req, res) => {
  const { userId } = req.body;

  try {
    const donations = await prisma.donation.findMany({
      where: { userId: Number(userId) },
    });

    res.status(200).json(donations);
  } catch (error) {
    console.error("Error retrieving donations:", error);
    res.status(500).json({ error: "Error retrieving donations" });
  }
};

module.exports = { handleDonation, getUserDonations };
