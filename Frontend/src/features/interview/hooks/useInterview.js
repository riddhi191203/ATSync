import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf, setPlanDay } from "../services/interview.api"
import { useContext, useEffect, useState } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"

// File downloads ask for a blob, so their error message arrives as a blob too.
const errorMessage = async (error, fallback) => {
    let data = error?.response?.data
    if (data instanceof Blob) {
        data = await data.text().then(JSON.parse).catch(() => null)
    }
    return data?.message || fallback
}


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, loadError, setLoadError, listError, setListError } = context

    const [downloading, setDownloading] = useState(false)
    const [downloadError, setDownloadError] = useState("")

    const generateReport = async ({
        jobDescription,
        selfDescription,
        resumeFile,
        resumeId,
        roadmapDays,
        technicalQuestionCount,
        behavioralQuestionCount,
        onUploadProgress
    }) => {
        setLoading(true)
        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile,
                resumeId,
                roadmapDays,
                technicalQuestionCount,
                behavioralQuestionCount,
                onUploadProgress
            })
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            console.log(error)
            const message = error?.response?.data?.message || "Unable to analyze resume right now. Please try again."
            throw new Error(message)
        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (interviewId) => {
        setLoading(true)
        try {
            const response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
            setLoadError("")
            return response.interviewReport
        } catch (error) {
            console.log(error)
            setReport(null)
            setLoadError(await errorMessage(error, "Could not load this report. Please try again."))
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReports = async ({ silent = false } = {}) => {
        if (!silent) {
            setLoading(true)
        }
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports)
            setListError("")
        } catch (error) {
            console.log(error)
            // A failed background refresh keeps the list already on screen.
            if (!silent) {
                setListError(await errorMessage(error, "Could not load your reports. Refresh the page to try again."))
            }
        } finally {
            if (!silent) {
                setLoading(false)
            }
        }

        return response?.interviewReports || []
    }

    const getResumePdf = async (interviewReportId) => {
        setDownloading(true)
        setDownloadError("")
        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.setTimeout(() => window.URL.revokeObjectURL(url), 0)
        }
        catch (error) {
            console.log(error)
            setDownloadError(await errorMessage(error, "Could not create the PDF. Please try again."))
        } finally {
            setDownloading(false)
        }
    }

    const [progressError, setProgressError] = useState("")

    const tickDay = async (reportId, day, done) => {
        // Shown at once, and put back if it cannot be saved.
        const show = (ticked) => setReport((current) => {
            if (current?._id !== reportId) return current
            const others = (current.completedDays ?? []).filter((d) => d !== day)
            return { ...current, completedDays: ticked ? [ ...others, day ] : others }
        })

        setProgressError("")
        show(done)
        try {
            await setPlanDay(reportId, day, done)
        } catch (error) {
            show(!done)
            setProgressError(await errorMessage(error, "Could not save your progress. Please try again."))
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId ])

    useEffect(() => {
        if (interviewId) {
            return
        }

        const syncReports = () => {
            getReports({ silent: true })
        }

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                syncReports()
            }
        }

        window.addEventListener("focus", syncReports)
        document.addEventListener("visibilitychange", handleVisibilityChange)
        const intervalId = window.setInterval(syncReports, 15000)

        return () => {
            window.removeEventListener("focus", syncReports)
            document.removeEventListener("visibilitychange", handleVisibilityChange)
            window.clearInterval(intervalId)
        }
    }, [ interviewId ])

    return { loading, report, reports, loadError, listError, downloading, downloadError, generateReport, getReportById, getReports, getResumePdf, progressError, tickDay }

}
