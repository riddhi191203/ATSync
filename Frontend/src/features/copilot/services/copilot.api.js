import api from "../../../lib/api.client"

const data = (response) => response.data

export const getOverview = () => api.get("/api/v1/copilot").then(data)
export const setGoal = (goal) => api.put("/api/v1/copilot/goal", { goal }).then(data)
export const getConversation = (id) => api.get(`/api/v1/copilot/conversations/${id}`).then(data)
export const sendMessage = (id, message) =>
    api.post(id ? `/api/v1/copilot/conversations/${id}/messages` : "/api/v1/copilot/conversations", { message }).then(data)
export const deleteConversation = (id) => api.delete(`/api/v1/copilot/conversations/${id}`)
