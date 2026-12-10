import api from "./api";

const clientService = {
  async listClients(params = {}) {
    const { data } = await api.get("/clients", { params });
    return {
      items: data?.data || [],
      pagination: data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    };
  },

  async getMyProfile() {
    const { data } = await api.get("/clients/me");
    return data?.data || null;
  },

  async getClientById(clientId) {
    const { data } = await api.get(`/clients/${clientId}`);
    return data?.data || null;
  },

  async createClient(payload) {
    const { data } = await api.post("/clients", payload);
    return data?.data || null;
  },

  async updateClient(clientId, payload) {
    const { data } = await api.put(`/clients/${clientId}`, payload);
    return data?.data || null;
  },

  async deactivateClient(clientId) {
    const { data } = await api.delete(`/clients/${clientId}`, {
      params: { mode: "deactivate" },
    });
    return data?.data || null;
  },

  async deleteClient(clientId) {
    const { data } = await api.delete(`/clients/${clientId}`);
    return data?.data || null;
  },

  async approveClient(clientId) {
    const { data } = await api.patch(`/clients/${clientId}/approve`);
    return data?.data || null;
  },

  async rejectClient(clientId, reason = "") {
    const { data } = await api.patch(`/clients/${clientId}/reject`, { reason });
    return data?.data || null;
  },
};

export default clientService;
