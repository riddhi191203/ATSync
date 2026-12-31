import api from "../../../lib/api.client"

const data = (response) => response.data

export const listSkills = () => api.get("/api/v1/skills").then(data)
export const addSkill = (fields) => api.post("/api/v1/skills", fields).then(data)
export const setLevel = (id, level) => api.patch(`/api/v1/skills/${id}`, { level }).then(data)
export const deleteSkill = (id) => api.delete(`/api/v1/skills/${id}`)
