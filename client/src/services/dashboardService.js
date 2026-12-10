import api from "./api";

const dashboardService = {
  async getAdminOverview(params = {}) {
    const { data } = await api.get("/dashboard/admin", { params });
    return data?.data || null;
  },

  async getClientOverview() {
    const { data } = await api.get("/dashboard/client");
    return data?.data || null;
  },
};

export default dashboardService;
