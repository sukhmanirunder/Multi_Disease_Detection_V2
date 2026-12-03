const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const chatRoutes = require("./routes/chatRoutes");
const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const predictionRoutes = require("./routes/predictionRoutes");

const app = express();

// =========================================================
// MIDDLEWARES
// =========================================================

// 1. Enable CORS for Vercel and Localhost
app.use(cors({
  origin: ["http://localhost:5173", "https://multi-disease-detection-v2.vercel.app"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  exposedHeaders: ["Content-Disposition"]
}));

// 2. Parse JSON bodies
app.use(express.json());

// 3. Security and Logging
app.use(helmet());
app.use(morgan("dev"));

// =========================================================
// ROUTES
// =========================================================

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/chat", chatRoutes);

// Home Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "AI Multi Disease Backend Running 🚀"
    });
});

module.exports = app;