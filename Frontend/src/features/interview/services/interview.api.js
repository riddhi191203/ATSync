import api from "../../../lib/api.client";


/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({
    jobDescription,
    selfDescription,
    resumeFile,
    resumeId,
    roadmapDays,
    technicalQuestionCount,
    behavioralQuestionCount,
    onUploadProgress
}) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resume", resumeFile)
    } else if (resumeId) {
        formData.append("resumeId", resumeId)
    }
    formData.append("roadmapDays", String(roadmapDays))
    formData.append("technicalQuestionCount", String(technicalQuestionCount))
    formData.append("behavioralQuestionCount", String(behavioralQuestionCount))

    const response = await api.post("/api/interview/", formData, { onUploadProgress })

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


export const suggestImprovements = (interviewId) =>
    api.post(`/api/interview/report/${interviewId}/suggestions`).then((response) => response.data)


export const setPlanDay = (interviewId, day, done) =>
    api.put(`/api/interview/report/${interviewId}/progress`, { day, done }).then((response) => response.data)


export const deleteInterviewReport = (interviewId) => api.delete(`/api/interview/report/${interviewId}`)


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}


/**
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`, null, {
        responseType: "blob"
    })

    return response.data
}
