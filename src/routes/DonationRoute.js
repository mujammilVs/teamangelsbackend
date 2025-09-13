const express = require("express");
const {
  handleDonation,
  getUserDonations,
} = require("../controllers/DonationController");

const router = express.Router();

router.post("/saveddetails", handleDonation);
router.post("/", getUserDonations);

module.exports = router;
