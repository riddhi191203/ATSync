import api from "../../../lib/api.client"

const data = (response) => response.data

export const listSessions = () => api.get("/api/v1/interviews").then(data)
export const createSession = (fields) => api.post("/api/v1/interviews", fields).then(data)
export const getSession = (id) => api.get(`/api/v1/interviews/${id}`).then(data)
export const sendAnswer = (id, questionId, answer) => api.put(`/api/v1/interviews/${id}/questions/${questionId}/answer`, { answer }).then(data)
export const deleteSession = (id) => api.delete(`/api/v1/interviews/${id}`)
