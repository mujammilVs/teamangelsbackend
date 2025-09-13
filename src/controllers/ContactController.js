const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const GetContactDetails = async (req, res) => {
  try {
    const Contancts = await prisma.contactForm.findMany();
    res.json(Contancts);
  } catch (error) {
    res.status(500).json({ error: "Error fetching contact details" });
  }
};

const ContactUs = async (req, res) => {
  const { firstName, lastName, email, phoneNumber, message } = req.body;

  try {
    // Check if the email already exists
    const existingContact = await prisma.contactForm.findFirst({
      where: { email },
    });

    if (existingContact) {
      return res
        .status(400)
        .json({ message: "This email has already been used to contact us." });
    }

    // Create new contact entry
    const newEntry = await prisma.contactForm.create({
      data: {
        firstName,
        lastName,
        email,
        phoneNumber,
        message,
      },
    });

    return res.status(201).json(newEntry);
  } catch (error) {
    console.error("Error saving contact form:", error);
    return res
      .status(500)
      .json({ error: "An error occurred while saving the form." });
  }
};

module.exports = { GetContactDetails, ContactUs };
