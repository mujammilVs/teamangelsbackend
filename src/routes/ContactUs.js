const express = require("express");
const {ContactUs,GetContactDetails} = require("../controllers/ContactController");

const router = express.Router();

router.post("/", ContactUs);
router.get("/" , GetContactDetails)

module.exports = router;
