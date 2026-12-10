import api from "./api";

const appointmentService = {
  async listAppointments(params = {}) {
    const { data } = await api.get("/appointments", { params });
    return {
      items: data?.data || [],
      pagination: data?.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 },
    };
  },

  async getAppointmentById(appointmentId) {
    const { data } = await api.get(`/appointments/${appointmentId}`);
    return data?.data || null;
  },

  async getAvailableSlots(date) {
    const { data } = await api.get("/appointments/available-slots", { params: { date } });
    return data?.data?.slots || [];
  },

  async createAppointment(payload) {
    const { data } = await api.post("/appointments", payload);
    return data?.data || null;
  },

  async approveAppointment(appointmentId, admin_notes = "") {
    const { data } = await api.patch(`/appointments/${appointmentId}/approve`, { admin_notes });
    return data?.data || null;
  },

  async rejectAppointment(appointmentId, reason) {
    const { data } = await api.patch(`/appointments/${appointmentId}/reject`, { reason });
    return data?.data || null;
  },

  async rescheduleAppointment(appointmentId, payload) {
    const { data } = await api.patch(`/appointments/${appointmentId}/reschedule`, payload);
    return data?.data || null;
  },

  async cancelAppointment(appointmentId) {
    const { data } = await api.patch(`/appointments/${appointmentId}/cancel`);
    return data?.data || null;
  },

  async completeAppointment(appointmentId) {
    const { data } = await api.patch(`/appointments/${appointmentId}/complete`);
    return data?.data || null;
  },
};

export default appointmentService;
