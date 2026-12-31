import api from "../../../lib/api.client"

const data = (response) => response.data

export const getPortfolio = () => api.get("/api/v1/portfolio").then(data)
export const connectGithub = (username) => api.put("/api/v1/portfolio/github", { username }).then(data)
export const syncPortfolio = () => api.post("/api/v1/portfolio/sync").then(data)
export const updateProject = (repoId, fields) => api.patch(`/api/v1/portfolio/projects/${repoId}`, fields).then(data)
export const disconnect = () => api.delete("/api/v1/portfolio")
