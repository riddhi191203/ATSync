import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { Link, MemoryRouter, Route, Routes } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AuthProvider } from "../auth/auth.context"
import { InterviewProvider } from "./interview.context"
import Interview from "./pages/Interview"
import { generateResumePdf, getInterviewReportById } from "./services/interview.api"

vi.mock("./services/interview.api", () => ({
    getAllInterviewReports: vi.fn(), generateInterviewReport: vi.fn(),
    getInterviewReportById: vi.fn(), generateResumePdf: vi.fn()
}))

const report = {
    _id: "a", title: "First Role", matchScore: 70,
    technicalQuestions: [], behavioralQuestions: [], skillGaps: [], preparationPlan: []
}

const notFound = { response: { data: { message: "Interview report not found." } } }

const open = () => render(
    <AuthProvider>
        <InterviewProvider>
            <MemoryRouter initialEntries={[ "/interview/a" ]}>
                <Link to="/interview/b">Other report</Link>
                <Routes>
                    <Route path="/interview/:interviewId" element={<Interview />} />
                </Routes>
            </MemoryRouter>
        </InterviewProvider>
    </AuthProvider>
)

beforeEach(() => {
    vi.resetAllMocks()
    vi.spyOn(console, "log").mockImplementation(() => {})
})
afterEach(cleanup)

describe("report page", () => {
    it("never shows the previous report when the next one fails to load", async () => {
        getInterviewReportById.mockResolvedValueOnce({ interviewReport: report }).mockRejectedValueOnce(notFound)
        open()
        await screen.findByRole("heading", { name: "First Role" })

        fireEvent.click(screen.getByText("Other report"))

        expect(await screen.findByText("Interview report not found.")).toBeTruthy()
        expect(screen.queryByText("First Role")).toBeNull()
    })

    it("can try again after a failed load", async () => {
        getInterviewReportById.mockRejectedValueOnce(notFound).mockResolvedValue({ interviewReport: report })
        open()
        fireEvent.click(await screen.findByRole("button", { name: "Try again" }))
        expect(await screen.findByRole("heading", { name: "First Role" })).toBeTruthy()
    })

    it("shows why a PDF download failed and keeps the report open", async () => {
        getInterviewReportById.mockResolvedValue({ interviewReport: report })
        // Downloads ask for a blob, so the error body is a blob as well.
        const body = new Blob([ JSON.stringify({ message: "Hourly limit reached." }) ])
        body.text ??= () => Promise.resolve(JSON.stringify({ message: "Hourly limit reached." }))
        generateResumePdf.mockRejectedValue({ response: { data: body } })
        open()

        fireEvent.click(await screen.findByRole("button", { name: "Download Resume PDF" }))

        expect((await screen.findByRole("alert")).textContent).toBe("Hourly limit reached.")
        expect(screen.getByRole("heading", { name: "First Role" })).toBeTruthy()
    })
})
