import express from "express";
import VehicleLog from "../models/VehicleLog.js";

const router = express.Router();

// POST: handle gate in/out
router.post("/", async (req, res) => {
  try {
    const { plateNumber } = req.body;
    if (!plateNumber) {
      return res.status(400).json({ error: "plateNumber is required" });
    }

    let lastTrip = await VehicleLog.findOne({
      plateNumber,
      gateOutTime: null,
    }).sort({ createdAt: -1 });

    let message;
    if (!lastTrip) {
      // Create Gate In
      lastTrip = await VehicleLog.create({
        plateNumber,
        gateInTime: new Date(),
      });
      message = "Vehicle Gate In recorded";
    } else {
      // Update with Gate Out
      lastTrip.gateOutTime = new Date();
      await lastTrip.save();
      message = "Vehicle Gate Out recorded";
    }

    const io = req.app.get("io");

    // 🔥 Emit events for all clients
    io.emit("update_trip", lastTrip); // specific trip update
    io.emit("update_inside");         // trigger inside refresh
    io.emit("update_history");        // trigger history refresh

    res.json({ message, trip: lastTrip });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: vehicles currently inside
router.get("/inside", async (req, res) => {
  try {
    const insideVehicles = await VehicleLog.find({ gateOutTime: null });
    res.json(insideVehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET: full history
router.get("/history", async (req, res) => {
  try {
    const history = await VehicleLog.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
