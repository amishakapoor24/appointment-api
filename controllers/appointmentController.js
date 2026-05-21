const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// @desc    Get all appointments (admin sees all, user sees own)
// @route   GET /api/appointments
// @access  Private
exports.getAllAppointments = async (req, res, next) => {
  try {
    const { status, sort } = req.query;
    let query = {};

    // Non-admin users can only see their own appointments
    if (req.user.role !== "admin") {
      query.patient = req.user.id;
    }

    if (status) query.status = status;

    let sortOption = {};
    if (sort === "date_asc") sortOption = { appointmentDate: 1 };
    else sortOption = { appointmentDate: -1 };

    const appointments = await Appointment.find(query)
      .sort(sortOption)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization fees");

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization fees");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Only owner or admin can view
    if (
      appointment.patient._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this appointment",
      });
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Private
exports.bookAppointment = async (req, res, next) => {
  try {
    req.body.patient = req.user.id;

    // Fetch doctor fees
    const doctor = await Doctor.findById(req.body.doctor);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor is not available for appointments",
      });
    }

    req.body.fees = doctor.fees;

    const appointment = await Appointment.create(req.body);

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment (status, notes)
// @route   PUT /api/appointments/:id
// @access  Private
exports.updateAppointment = async (req, res, next) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Only owner or admin can update
    if (
      appointment.patient.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this appointment",
      });
    }

    appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel / Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Only owner or admin can cancel
    if (
      appointment.patient.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this appointment",
      });
    }

    await appointment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
