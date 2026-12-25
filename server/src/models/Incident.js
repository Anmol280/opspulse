import mongoose from "mongoose";

const incidentLogSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true },
    author: { type: String, default: "on-call", trim: true }
  },
  { timestamps: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    severity: { type: String, enum: ["P1", "P2", "P3"], default: "P2" },
    status: { type: String, enum: ["open", "investigating", "resolved"], default: "open" },
    assignee: { type: String, default: "Unassigned", trim: true },
    description: { type: String, default: "", trim: true },
    resolvedAt: { type: Date, default: null },
    timeline: [incidentLogSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Incident", incidentSchema);
