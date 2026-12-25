import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import servicesRouter from "./routes/services.js";
import incidentsRouter from "./routes/incidents.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "opspulse-api",
    dbState: mongoose.connection.readyState
  });
});

app.use("/api/services", servicesRouter);
app.use("/api/incidents", incidentsRouter);

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`OpsPulse API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Startup error:", err.message);
    process.exit(1);
  }
}

start();
