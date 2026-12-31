import api from "../../../lib/api.client"

const data = (response) => response.data

export const listApplications = () => api.get("/api/v1/applications").then(data)
export const getApplication = (id) => api.get(`/api/v1/applications/${id}`).then(data)
export const createApplication = (fields) => api.post("/api/v1/applications", fields).then(data)
export const updateApplication = (id, fields) => api.patch(`/api/v1/applications/${id}`, fields).then(data)
export const deleteApplication = (id) => api.delete(`/api/v1/applications/${id}`)
