const appointmentService = require("../services/appointmentService");
const { AppError, sendSuccess, sendCreated, sendPaginated } = require("../utils/responseHandler");

const parseId = (raw) => {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid appointment ID.", 400);
    }
    return id;
};

const getAvailableSlots = async (req, res, next) => {
    try {
        const date = req.query.date || new Date().toISOString().slice(0, 10);
        const slots = await appointmentService.getAvailableSlots(date);
        return sendSuccess(res, { date, slots }, "Available slots retrieved.");
    } catch (error) {
        return next(error);
    }
};

const listAppointments = async (req, res, next) => {
    try {
        const result = await appointmentService.listAppointments(req.user, req.query);
        return sendPaginated(res, result.items, result.pagination, "Appointments retrieved successfully.");
    } catch (error) {
        return next(error);
    }
};

const getAppointmentById = async (req, res, next) => {
    try {
        const apt = await appointmentService.getAppointmentById(parseId(req.params.id), req.user);
        return sendSuccess(res, apt, "Appointment details retrieved.");
    } catch (error) {
        return next(error);
    }
};

const createAppointment = async (req, res, next) => {
    try {
        const created = await appointmentService.createAppointment(req.user, req.body);
        return sendCreated(res, created, "Appointment request submitted and pending approval.");
    } catch (error) {
        return next(error);
    }
};

const approveAppointment = async (req, res, next) => {
    try {
        const updated = await appointmentService.approveAppointment(
            req.user.id,
            parseId(req.params.id),
            req.body?.admin_notes
        );
        return sendSuccess(res, updated, "Appointment approved and slot confirmed.");
    } catch (error) {
        return next(error);
    }
};

const rejectAppointment = async (req, res, next) => {
    try {
        const updated = await appointmentService.rejectAppointment(
            req.user.id,
            parseId(req.params.id),
            req.body?.reason || req.body?.rejection_reason
        );
        return sendSuccess(res, updated, "Appointment rejected.");
    } catch (error) {
        return next(error);
    }
};

const rescheduleAppointment = async (req, res, next) => {
    try {
        const updated = await appointmentService.rescheduleAppointment(
            req.user.id,
            parseId(req.params.id),
            req.body
        );
        return sendSuccess(res, updated, "Appointment rescheduled.");
    } catch (error) {
        return next(error);
    }
};

const cancelAppointment = async (req, res, next) => {
    try {
        const updated = await appointmentService.cancelAppointment(req.user, parseId(req.params.id));
        return sendSuccess(res, updated, "Appointment cancelled.");
    } catch (error) {
        return next(error);
    }
};

const completeAppointment = async (req, res, next) => {
    try {
        const updated = await appointmentService.completeAppointment(req.user.id, parseId(req.params.id));
        return sendSuccess(res, updated, "Appointment marked as completed.");
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getAvailableSlots,
    listAppointments,
    getAppointmentById,
    createAppointment,
    approveAppointment,
    rejectAppointment,
    rescheduleAppointment,
    cancelAppointment,
    completeAppointment
};
