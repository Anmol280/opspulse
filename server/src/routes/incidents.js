import express from "express";
import Incident from "../models/Incident.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;

    const incidents = await Incident.find(filter)
      .populate("service", "name environment status latencyMs")
      .sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const payload = {
      ...req.body,
      timeline: req.body.timeline?.length
        ? req.body.timeline
        : [{ note: "Incident created", author: req.body.assignee || "on-call" }]
    };
    const incident = await Incident.create(payload);
    await incident.populate("service", "name environment status latencyMs");
    res.status(201).json(incident);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.status === "resolved" && !updates.resolvedAt) {
      updates.resolvedAt = new Date();
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate("service", "name environment status latencyMs");

    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json(incident);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/:id/timeline", async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          timeline: {
            note: req.body.note,
            author: req.body.author || "on-call"
          }
        }
      },
      { new: true, runValidators: true }
    ).populate("service", "name environment status latencyMs");

    if (!incident) return res.status(404).json({ error: "Incident not found" });
    res.json(incident);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
