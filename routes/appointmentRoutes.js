const express = require("express");
const router = express.Router();
const {
  getAllAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  cancelAppointment,
} = require("../controllers/appointmentController");
const { protect } = require("../middleware/auth");

// All appointment routes are protected
router.get("/", protect, getAllAppointments);
router.get("/:id", protect, getAppointmentById);
router.post("/", protect, bookAppointment);
router.put("/:id", protect, updateAppointment);
router.delete("/:id", protect, cancelAppointment);

module.exports = router;
