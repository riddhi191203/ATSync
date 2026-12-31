import api from "../../../lib/api.client"

const pdfForm = (file, fields = {}) => {
    const form = new FormData()
    Object.entries(fields).forEach(([ key, value ]) => form.append(key, value))
    form.append("resume", file)
    return form
}

const data = (response) => response.data

export const listResumes = () => api.get("/api/v1/resumes").then(data)
export const getResume = (id) => api.get(`/api/v1/resumes/${id}`).then(data)
export const createResume = (name, file) => api.post("/api/v1/resumes", pdfForm(file, { name })).then(data)
export const addVersion = (id, file) => api.post(`/api/v1/resumes/${id}/versions`, pdfForm(file)).then(data)
export const renameResume = (id, name) => api.patch(`/api/v1/resumes/${id}`, { name }).then(data)
export const deleteResume = (id) => api.delete(`/api/v1/resumes/${id}`)
export const deleteVersion = (id, versionId) => api.delete(`/api/v1/resumes/${id}/versions/${versionId}`).then(data)
