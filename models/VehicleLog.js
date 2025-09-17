import mongoose from "mongoose";

const vehicleLogSchema = new mongoose.Schema(
  {
    plateNumber: { type: String, required: true },
    gateInTime: { type: Date },
    gateOutTime: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("VehicleLog", vehicleLogSchema);
