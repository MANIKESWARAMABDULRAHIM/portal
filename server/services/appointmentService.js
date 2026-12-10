const { withTransaction } = require("../config/db");
const appointmentModel = require("../models/appointmentModel");
const clientModel = require("../models/clientModel");
const projectModel = require("../models/projectModel");
const notificationModel = require("../models/notificationModel");
const notificationService = require("./notificationService");
const { generateReference } = require("../utils/generateReference");
const { AppError } = require("../utils/responseHandler");

const STANDARD_SLOTS = [
    { start: "09:00:00", end: "10:00:00", label: "09:00 AM - 10:00 AM" },
    { start: "10:00:00", end: "11:00:00", label: "10:00 AM - 11:00 AM" },
    { start: "11:30:00", end: "12:30:00", label: "11:30 AM - 12:30 PM" },
    { start: "14:00:00", end: "15:00:00", label: "02:00 PM - 03:00 PM" },
    { start: "15:30:00", end: "16:30:00", label: "03:30 PM - 04:30 PM" },
    { start: "17:00:00", end: "18:00:00", label: "05:00 PM - 06:00 PM" }
];

const normalizeTime = (timeStr) => {
    const trimmed = String(timeStr || "").trim();
    if (/^\d{2}:\d{2}$/.test(trimmed)) return `${trimmed}:00`;
    if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed;
    throw new AppError("Invalid time format. Use HH:MM or HH:MM:SS.", 400);
};

const normalizeMeetingType = (raw) => {
    const upper = String(raw || "ONLINE").trim().toUpperCase().replace(/\s+/g, "_");
    if (upper === "ONLINE" || upper === "IN_PERSON") return upper;
    throw new AppError("Meeting type must be ONLINE or IN_PERSON.", 400);
};

const assertNotPastDate = (dateStr) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ""))) {
        throw new AppError("Invalid appointment date format (YYYY-MM-DD required).", 400);
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    if (dateStr < todayIso) {
        throw new AppError("Appointment date cannot be in the past.", 400);
    }
};

const assertAppointmentAccess = (apt, user) => {
    if (!apt) throw new AppError("Appointment not found.", 404);
    if (user.role === "CLIENT" && apt.client_id !== user.client_id) {
        throw new AppError("Access denied. You may only access your own appointments.", 403);
    }
};

const getAvailableSlots = async (dateStr) => {
    assertNotPastDate(dateStr);
    const takenStarts = new Set(await appointmentModel.findApprovedSlotsByDate(dateStr));
    return STANDARD_SLOTS.map((slot) => ({
        ...slot,
        available: !takenStarts.has(slot.start)
    }));
};

const listAppointments = async (user, query) => {
    const scopedClientId = user.role === "CLIENT" ? user.client_id : query.clientId || null;
    return appointmentModel.listAppointments({
        clientId: scopedClientId,
        status: query.status || "",
        date: query.date || "",
        search: query.search || "",
        page: query.page,
        limit: query.limit
    });
};

const getAppointmentById = async (appointmentId, user) => {
    const apt = await appointmentModel.findAppointmentById(appointmentId);
    assertAppointmentAccess(apt, user);
    return apt;
};

const createAppointment = async (user, payload) => {
    assertNotPastDate(payload.appointment_date);
    const startTime = normalizeTime(payload.start_time);
    const matchedSlot = STANDARD_SLOTS.find((s) => s.start === startTime);
    const endTime = payload.end_time ? normalizeTime(payload.end_time) : matchedSlot?.end || "10:00:00";

    if (startTime >= endTime) {
        throw new AppError("End time must be after start time.", 400);
    }

    const meetingType = normalizeMeetingType(payload.meeting_type);
    const targetClientId = user.role === "CLIENT" ? user.client_id : Number(payload.client_id);

    if (!targetClientId) {
        throw new AppError("Valid client profile is required to book an appointment.", 400);
    }

    return withTransaction(async (conn) => {
        const client = await clientModel.findClientById(targetClientId, conn);
        if (!client) {
            throw new AppError("Client not found.", 404);
        }

        if (payload.project_id) {
            const project = await projectModel.findProjectById(Number(payload.project_id), conn);
            if (!project) {
                throw new AppError("Referenced project not found.", 404);
            }
            if (project.client_id !== client.client_id) {
                throw new AppError("Project does not belong to the specified client.", 403);
            }
        }

        const existingConflict = await appointmentModel.findApprovedSlotConflict(
            { date: payload.appointment_date, startTime },
            conn,
            true
        );
        if (existingConflict) {
            throw new AppError(
                `Selected time slot (${payload.appointment_date} ${startTime.slice(0, 5)}) is already reserved.`,
                409
            );
        }

        const bookingReference = generateReference("BB-APT");
        const appointmentId = await appointmentModel.createAppointment(
            {
                booking_reference: bookingReference,
                client_id: client.client_id,
                project_id: payload.project_id ? Number(payload.project_id) : null,
                appointment_date: payload.appointment_date,
                start_time: startTime,
                end_time: endTime,
                meeting_type: meetingType,
                message: payload.message ? payload.message.trim() : null
            },
            conn
        );

        await notificationService.notifyAdmins(
            {
                title: "New Appointment Request",
                message: `${client.company_name} (${client.full_name}) requested a ${meetingType} consultation on ${payload.appointment_date} at ${startTime.slice(0, 5)}.`,
                notificationType: "APPOINTMENT_REQUESTED",
                relatedEntityType: "appointment",
                relatedEntityId: appointmentId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: user.id,
                action: "APPOINTMENT_REQUESTED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Submitted booking ${bookingReference} for ${payload.appointment_date} ${startTime.slice(0, 5)}.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

const approveAppointment = async (adminUserId, appointmentId, adminNotes = "") => {
    return withTransaction(async (conn) => {
        const target = await appointmentModel.findAppointmentForUpdate(appointmentId, conn);
        if (!target) {
            throw new AppError("Appointment not found.", 404);
        }

        if (["CANCELLED", "COMPLETED"].includes(target.status)) {
            throw new AppError(`Cannot approve an appointment that is already ${target.status}.`, 400);
        }

        const conflict = await appointmentModel.findApprovedSlotConflict(
            { date: target.appointment_date, startTime: target.start_time, excludeId: target.id },
            conn,
            true
        );
        if (conflict) {
            throw new AppError(
                `Slot ${target.appointment_date} ${target.start_time.slice(0, 5)} is already reserved by ${conflict.booking_reference}.`,
                409
            );
        }

        const slotKey = `${target.appointment_date}_${target.start_time}`;
        await appointmentModel.updateAppointmentState(
            appointmentId,
            {
                status: "APPROVED",
                adminNotes: adminNotes ? adminNotes.trim() : target.admin_notes,
                rejectionReason: null,
                confirmedSlotKey: slotKey
            },
            conn
        );

        await notificationService.notifyUser(
            target.client_user_id,
            {
                title: "Appointment Approved",
                message: `Your booking ${target.booking_reference} on ${target.appointment_date} at ${target.start_time.slice(0, 5)} has been confirmed.`,
                notificationType: "APPOINTMENT_APPROVED",
                relatedEntityType: "appointment",
                relatedEntityId: appointmentId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "APPOINTMENT_APPROVED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Approved booking ${target.booking_reference} for ${target.appointment_date} ${target.start_time.slice(0, 5)}.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

const rejectAppointment = async (adminUserId, appointmentId, reason = "") => {
    return withTransaction(async (conn) => {
        const target = await appointmentModel.findAppointmentForUpdate(appointmentId, conn);
        if (!target) throw new AppError("Appointment not found.", 404);

        await appointmentModel.updateAppointmentState(
            appointmentId,
            {
                status: "REJECTED",
                rejectionReason: reason ? reason.trim() : "Request declined by administrator.",
                confirmedSlotKey: null
            },
            conn
        );

        await notificationService.notifyUser(
            target.client_user_id,
            {
                title: "Appointment Rejected",
                message: `Your booking ${target.booking_reference} was declined.${reason ? ` Reason: ${reason.trim()}` : ""}`,
                notificationType: "APPOINTMENT_REJECTED",
                relatedEntityType: "appointment",
                relatedEntityId: appointmentId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "APPOINTMENT_REJECTED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Rejected booking ${target.booking_reference}.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

const rescheduleAppointment = async (adminUserId, appointmentId, payload) => {
    assertNotPastDate(payload.appointment_date);
    const startTime = normalizeTime(payload.start_time);
    const matchedSlot = STANDARD_SLOTS.find((s) => s.start === startTime);
    const endTime = payload.end_time ? normalizeTime(payload.end_time) : matchedSlot?.end || "10:00:00";

    if (startTime >= endTime) {
        throw new AppError("End time must be after start time.", 400);
    }

    return withTransaction(async (conn) => {
        const target = await appointmentModel.findAppointmentForUpdate(appointmentId, conn);
        if (!target) throw new AppError("Appointment not found.", 404);

        const conflict = await appointmentModel.findApprovedSlotConflict(
            { date: payload.appointment_date, startTime, excludeId: target.id },
            conn,
            true
        );
        if (conflict) {
            throw new AppError(
                `Target slot ${payload.appointment_date} ${startTime.slice(0, 5)} is already reserved by ${conflict.booking_reference}.`,
                409
            );
        }

        await appointmentModel.updateAppointmentState(
            appointmentId,
            {
                status: "RESCHEDULED",
                appointmentDate: payload.appointment_date,
                startTime,
                endTime,
                adminNotes: payload.admin_notes ? payload.admin_notes.trim() : target.admin_notes,
                confirmedSlotKey: null
            },
            conn
        );

        await notificationService.notifyUser(
            target.client_user_id,
            {
                title: "Appointment Rescheduled",
                message: `Booking ${target.booking_reference} has been rescheduled to ${payload.appointment_date} at ${startTime.slice(0, 5)}.`,
                notificationType: "APPOINTMENT_RESCHEDULED",
                relatedEntityType: "appointment",
                relatedEntityId: appointmentId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "APPOINTMENT_RESCHEDULED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Rescheduled ${target.booking_reference} to ${payload.appointment_date} ${startTime.slice(0, 5)}.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

const cancelAppointment = async (user, appointmentId) => {
    return withTransaction(async (conn) => {
        const target = await appointmentModel.findAppointmentForUpdate(appointmentId, conn);
        assertAppointmentAccess(target, user);

        if (["COMPLETED", "CANCELLED"].includes(target.status)) {
            throw new AppError(`Appointment is already ${target.status}.`, 400);
        }

        await appointmentModel.updateAppointmentState(
            appointmentId,
            { status: "CANCELLED", confirmedSlotKey: null },
            conn
        );

        if (user.role === "CLIENT") {
            await notificationService.notifyAdmins(
                {
                    title: "Appointment Cancelled",
                    message: `${target.company_name} cancelled booking ${target.booking_reference}.`,
                    notificationType: "APPOINTMENT_CANCELLED",
                    relatedEntityType: "appointment",
                    relatedEntityId: appointmentId
                },
                conn
            );
        } else {
            await notificationService.notifyUser(
                target.client_user_id,
                {
                    title: "Appointment Cancelled",
                    message: `Your booking ${target.booking_reference} has been cancelled.`,
                    notificationType: "APPOINTMENT_CANCELLED",
                    relatedEntityType: "appointment",
                    relatedEntityId: appointmentId
                },
                conn
            );
        }

        await notificationModel.logActivity(
            {
                userId: user.id,
                action: "APPOINTMENT_CANCELLED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Cancelled booking ${target.booking_reference}.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

const completeAppointment = async (adminUserId, appointmentId) => {
    return withTransaction(async (conn) => {
        const target = await appointmentModel.findAppointmentForUpdate(appointmentId, conn);
        if (!target) throw new AppError("Appointment not found.", 404);

        await appointmentModel.updateAppointmentState(
            appointmentId,
            { status: "COMPLETED", confirmedSlotKey: null },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "APPOINTMENT_COMPLETED",
                entityType: "appointment",
                entityId: appointmentId,
                description: `Marked booking ${target.booking_reference} as COMPLETED.`
            },
            conn
        );

        return appointmentModel.findAppointmentById(appointmentId, conn);
    });
};

module.exports = {
    STANDARD_SLOTS,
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
