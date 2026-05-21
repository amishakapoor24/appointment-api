const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Doctor name is required"],
      minlength: [3, "Name must be at least 3 characters"],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, "Specialization is required"],
      enum: [
        "General Physician",
        "Dermatologist",
        "Cardiologist",
        "Orthopedic",
        "Pediatrician",
        "Neurologist",
        "Dentist",
        "Other",
      ],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^[0-9]{10}$/, "Please enter a valid 10-digit phone number"],
    },
    experience: {
      type: Number,
      required: [true, "Years of experience is required"],
      min: [0, "Experience cannot be negative"],
    },
    fees: {
      type: Number,
      required: [true, "Consultation fees is required"],
      min: [0, "Fees cannot be negative"],
    },
    availableDays: {
      type: [String],
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    },
    availableTime: {
      start: { type: String, default: "09:00" },
      end: { type: String, default: "17:00" },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", DoctorSchema);
