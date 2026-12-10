import api from "./api";

const notificationService = {
  async listNotifications(params = {}) {
    const { data } = await api.get("/notifications", { params });
    return {
      items: data?.data?.items || [],
      unreadCount: data?.data?.unreadCount || 0,
      pagination: data?.data?.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 },
    };
  },

  async markAsRead(notificationId) {
    const { data } = await api.patch(`/notifications/${notificationId}/read`);
    return data;
  },

  async markAllAsRead() {
    const { data } = await api.patch("/notifications/read-all");
    return data?.data || null;
  },
};

export default notificationService;
