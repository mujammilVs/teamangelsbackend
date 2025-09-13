const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const bodyParser = require("body-parser");
const Register = require("./src/routes/Register");
const Contact = require("./src/routes/ContactUs");
const Donation = require("./src/routes/DonationRoute");
const Razorpay = require("./src/routes/RazarpayRoute");
const receiptRoutes = require("./src/routes/receiptRoutes");

const PORT = process.env.PORT || 3001;
const app = express();

const corsOptions = {
  origin: [
    "http://127.0.1:5173",
    "http://localhost:5173",
    "https://www.teamangels.in/",
    "https://52.66.192.109",
  ],

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.json());

app.use("/user", Register);

app.use("/contact", Contact);
app.use("/donation", Donation);
app.use("/api", Razorpay);
app.use("/api/receipts", receiptRoutes);

app.get("/", (req, res) => {
  res.send(`App Is running ${PORT}`);
});

app.listen(PORT, () => console.log(`app is running on ${PORT}`));
