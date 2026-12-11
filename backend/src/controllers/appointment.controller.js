import { Appointment } from '../models/Appointment.js';
import { Service } from '../models/Service.js';
import { emailService } from '../services/email.service.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const timeToMinutes = (timeStr = '09:30') => {
  const [hh, mm] = String(timeStr).split(':').map((n) => parseInt(n, 10) || 0);
  return hh * 60 + mm;
};

const calculateEndTime = (startTime, durationMinutes = 45) => {
  const total = timeToMinutes(startTime) + Math.max(15, Number(durationMinutes) || 45);
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

const getSalonNow = () => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = Object.fromEntries(formatter.formatToParts(new Date()).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour === '24' ? 0 : parts.hour);
  const minute = Number(parts.minute || 0);
  return {
    todayStr: `${parts.year}-${parts.month}-${parts.day}`,
    minutesFromMidnight: hour * 60 + minute
  };
};

const isIntervalOverlap = (s1, e1, s2, e2) => s1 < e2 && s2 < e1;

/**
 * Helper to generate human-readable unique booking ID e.g. "EN-2026-84920"
 */
const generateBookingId = () => {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `EN-${new Date().getFullYear()}-${randomDigits}`;
};

/**
 * @desc    Create a new appointment reservation
 * @route   POST /api/v1/appointments
 * @access  Private / Customer
 */
export const createAppointment = asyncHandler(async (req, res) => {
  const { serviceId, date, startTime, notes } = req.body;
  const customerId = req.user._id;

  // 1. Validate Date & Time (Prevent past bookings in Salon Timezone)
  const { todayStr, minutesFromMidnight } = getSalonNow();

  if (date < todayStr) {
    throw new ApiError(400, 'Cannot book appointments for past dates');
  }

  if (date === todayStr) {
    const slotMinutes = timeToMinutes(startTime);
    if (slotMinutes <= minutesFromMidnight + 10) {
      throw new ApiError(400, 'Cannot book an appointment time that has already passed today');
    }
  }

  // 2. Fetch Service
  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new ApiError(404, 'Selected service is no longer available');
  }

  const duration = service.duration || 45;
  const startMins = timeToMinutes(startTime);
  const endMins = startMins + duration;
  const endTime = calculateEndTime(startTime, duration);

  // 3. Prevent duplicate booking for the same customer in overlapping time
  const existingCustomerAppointments = await Appointment.find({
    customer: customerId,
    date,
    status: { $in: ['pending', 'confirmed'] }
  }).lean();

  const hasOverlap = existingCustomerAppointments.some((appt) =>
    isIntervalOverlap(startMins, endMins, timeToMinutes(appt.startTime), timeToMinutes(appt.endTime))
  );

  if (hasOverlap) {
    throw new ApiError(
      409,
      'You already have an appointment booked around this time. Please choose a different time.'
    );
  }

  // 4. Create Appointment
  const appointment = await Appointment.create({
    bookingId: generateBookingId(),
    customer: customerId,
    service: service._id,
    date,
    startTime,
    endTime,
    duration,
    price: 0,
    finalAmount: 0,
    notes: notes || '',
    status: 'confirmed'
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('service', 'name category duration images')
    .populate('customer', 'name email phone');

  // 5. Dispatch Non-blocking Appointment Confirmation Email
  emailService.sendAppointmentConfirmationEmail(populated).catch((err) => {
    console.error('Email send error:', err);
  });

  return res.status(201).json(
    new ApiResponse(201, populated, 'Appointment booked successfully!')
  );
});

/**
 * @desc    Get single appointment details by ID
 * @route   GET /api/v1/appointments/:id
 * @access  Private / Customer, Admin (Strict IDOR Protected)
 */
export const getAppointmentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const appointment = await Appointment.findById(id)
    .populate('service', 'name category duration images')
    .populate('customer', 'name email phone');

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  if (
    req.user.role !== 'admin' &&
    appointment.customer._id.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Unauthorized: Access to this appointment is denied');
  }

  return res.status(200).json(
    new ApiResponse(200, appointment, 'Appointment details fetched successfully')
  );
});

/**
 * @desc    Get logged in customer's appointments
 * @route   GET /api/v1/appointments/my
 * @access  Private / Customer
 */
export const getMyAppointments = asyncHandler(async (req, res) => {
  const customerId = req.user._id;
  const { status } = req.query;

  const filter = { customer: customerId };
  if (status && status !== 'all') {
    filter.status = status;
  }

  const appointments = await Appointment.find(filter)
    .populate('service', 'name category duration images')
    .sort({ date: -1, startTime: -1 })
    .lean();

  return res.status(200).json(
    new ApiResponse(200, appointments, 'Your appointments fetched successfully')
  );
});

/**
 * @desc    Cancel an appointment
 * @route   PUT /api/v1/appointments/:id/cancel
 * @access  Private / Customer or Admin
 */
export const cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const user = req.user;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  if (
    appointment.customer.toString() !== user._id.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Unauthorized to cancel this appointment');
  }

  if (appointment.status === 'cancelled') {
    throw new ApiError(400, 'This appointment is already cancelled');
  }

  appointment.status = 'cancelled';
  appointment.cancellationReason = reason || 'Cancelled by user';
  appointment.cancelledAt = new Date();
  appointment.cancelledBy = user.role;

  await appointment.save();

  const populated = await Appointment.findById(appointment._id)
    .populate('service', 'name category duration')
    .populate('customer', 'name email phone');

  emailService.sendAppointmentCancellationEmail(populated, reason).catch((err) => {
    console.error('Cancellation email error:', err);
  });

  return res.status(200).json(
    new ApiResponse(200, populated, 'Appointment cancelled successfully')
  );
});

/**
 * @desc    Reschedule appointment date and time
 * @route   PUT /api/v1/appointments/:id/reschedule
 * @access  Private / Customer or Admin
 */
export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { newDate, newStartTime } = req.body;
  const user = req.user;

  const appointment = await Appointment.findById(id).populate('service');
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  if (
    appointment.customer.toString() !== user._id.toString() &&
    user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Unauthorized to reschedule this appointment');
  }

  const { todayStr, minutesFromMidnight } = getSalonNow();

  if (newDate < todayStr) {
    throw new ApiError(400, 'Cannot reschedule appointments to past dates');
  }

  if (newDate === todayStr) {
    const slotMinutes = timeToMinutes(newStartTime);
    if (slotMinutes <= minutesFromMidnight + 10) {
      throw new ApiError(400, 'Cannot reschedule to a time that has already passed today');
    }
  }

  const duration = appointment.duration || appointment.service?.duration || 45;
  const newStartMins = timeToMinutes(newStartTime);
  const newEndMins = newStartMins + duration;
  const endTime = calculateEndTime(newStartTime, duration);

  const existingCustomerAppointments = await Appointment.find({
    _id: { $ne: appointment._id },
    customer: appointment.customer,
    date: newDate,
    status: { $in: ['pending', 'confirmed'] }
  }).lean();

  const hasOverlap = existingCustomerAppointments.some((appt) =>
    isIntervalOverlap(newStartMins, newEndMins, timeToMinutes(appt.startTime), timeToMinutes(appt.endTime))
  );

  if (hasOverlap) {
    throw new ApiError(409, 'You already have another appointment overlapping this time');
  }

  const oldDate = appointment.date;
  const oldStartTime = appointment.startTime;

  appointment.date = newDate;
  appointment.startTime = newStartTime;
  appointment.endTime = endTime;
  appointment.status = 'confirmed';
  await appointment.save();

  const populated = await Appointment.findById(appointment._id)
    .populate('service', 'name category duration')
    .populate('customer', 'name email phone');

  emailService.sendAppointmentRescheduledEmail(populated, {
    date: oldDate,
    startTime: oldStartTime
  }).catch((err) => {
    console.error('Reschedule email error:', err);
  });

  return res.status(200).json(
    new ApiResponse(200, populated, 'Appointment rescheduled successfully')
  );
});

/**
 * @desc    Send / Trigger Appointment Reminder Email
 * @route   POST /api/v1/appointments/:id/reminder
 * @access  Private / Admin or Customer owner
 */
export const sendAppointmentReminder = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const appointment = await Appointment.findById(id)
    .populate('service', 'name category duration')
    .populate('customer', 'name email phone');

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  if (
    req.user.role !== 'admin' &&
    appointment.customer?._id?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Unauthorized to send reminder for this appointment');
  }

  const result = await emailService.sendAppointmentReminderEmail(appointment);

  return res.status(200).json(
    new ApiResponse(200, result, `Reminder email sent to ${appointment.customer?.email}`)
  );
});

/**
 * @desc    Admin: Get all appointments with filters & pagination
 * @route   GET /api/v1/appointments/admin/all
 * @access  Private / Admin
 */
export const getAllAppointments = asyncHandler(async (req, res) => {
  const { status, date, page = 1, limit = 50 } = req.query;

  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (date) filter.date = date;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('service', 'name category duration')
      .populate('customer', 'name email phone')
      .sort({ date: -1, startTime: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Appointment.countDocuments(filter)
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        appointments,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum)
        }
      },
      'All appointments fetched successfully'
    )
  );
});

/**
 * @desc    Admin: Update appointment status (confirm, complete, cancel)
 * @route   PUT /api/v1/appointments/:id/status
 * @access  Private / Admin
 */
export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  appointment.status = status;
  await appointment.save();

  return res.status(200).json(
    new ApiResponse(200, appointment, `Appointment marked as ${status}`)
  );
});
