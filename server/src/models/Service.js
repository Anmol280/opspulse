import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    environment: { type: String, enum: ["prod", "staging", "dev"], default: "prod" },
    version: { type: String, default: "1.0.0", trim: true },
    status: { type: String, enum: ["healthy", "degraded", "down"], default: "healthy" },
    latencyMs: { type: Number, default: 42, min: 0 },
    uptimePct: { type: Number, default: 99.95, min: 0, max: 100 }
  },
  { timestamps: true }
);

export default mongoose.model("Service", serviceSchema);
