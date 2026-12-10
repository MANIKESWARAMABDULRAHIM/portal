import api from "./api";

const projectService = {
  async listProjects(params = {}) {
    const { data } = await api.get("/projects", { params });
    return {
      items: data?.data || [],
      pagination: data?.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 },
    };
  },

  async getProjectById(projectId) {
    const { data } = await api.get(`/projects/${projectId}`);
    return data?.data || null;
  },

  async createProject(payload) {
    const { data } = await api.post("/projects", payload);
    return data?.data || null;
  },

  async updateProject(projectId, payload) {
    const { data } = await api.put(`/projects/${projectId}`, payload);
    return data?.data || null;
  },

  async updateProjectStatus(projectId, status) {
    const { data } = await api.patch(`/projects/${projectId}/status`, { status });
    return data?.data || null;
  },

  async updateProjectProgress(projectId, progress_percentage) {
    const { data } = await api.patch(`/projects/${projectId}/progress`, { progress_percentage });
    return data?.data || null;
  },

  async deleteProject(projectId) {
    const { data } = await api.delete(`/projects/${projectId}`);
    return data?.data || null;
  },

  async listMilestones(projectId) {
    const { data } = await api.get(`/projects/${projectId}/milestones`);
    return data?.data || [];
  },

  async addMilestone(projectId, payload) {
    const { data } = await api.post(`/projects/${projectId}/milestones`, payload);
    return data?.data || null;
  },

  async updateMilestone(milestoneId, payload) {
    const { data } = await api.put(`/milestones/${milestoneId}`, payload);
    return data?.data || null;
  },

  async deleteMilestone(milestoneId) {
    const { data } = await api.delete(`/milestones/${milestoneId}`);
    return data?.data || null;
  },
};

export default projectService;
