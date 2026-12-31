import api from "../../../lib/api.client"

export const searchJobs = (params) => api.get("/api/v1/jobs/search", { params }).then((response) => response.data)
