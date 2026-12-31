import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AuthProvider } from "./auth.context"
import Protected from "./components/Protected"
import { useAuth } from "./hooks/useAuth"
import { getMe } from "./services/auth.api"
import { getAuthToken, setAuthToken } from "../../lib/api.client"

vi.mock("./services/auth.api", () => ({ getMe: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn() }))

const Name = () => <p>Hello {useAuth().user.username}</p>

const open = () => render(
    <AuthProvider>
        <MemoryRouter>
            <Routes>
                <Route path="/" element={<Protected><Name /><Name /></Protected>} />
                <Route path="/login" element={<p>Login page</p>} />
            </Routes>
        </MemoryRouter>
    </AuthProvider>
)

const failWith = (status) => getMe.mockRejectedValue({ response: status ? { status } : undefined })

beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
})
afterEach(cleanup)

describe("restoring the session", () => {
    it("asks the server once, however many components use it", async () => {
        setAuthToken("t")
        getMe.mockResolvedValue({ user: { username: "Jane" } })
        open()
        expect(await screen.findAllByText("Hello Jane")).toHaveLength(2)
        expect(getMe).toHaveBeenCalledTimes(1)
    })

    it("sends a visitor to login without asking the server", async () => {
        open()
        expect(await screen.findByText("Login page")).toBeTruthy()
        expect(getMe).not.toHaveBeenCalled()
    })

    it("signs out when the token is rejected", async () => {
        setAuthToken("expired")
        failWith(401)
        open()
        expect(await screen.findByText("Login page")).toBeTruthy()
        expect(getAuthToken()).toBeNull()
    })

    it.each([ 500, undefined ])("stays signed in when the server fails (status %s)", async (status) => {
        setAuthToken("t")
        failWith(status)
        open()
        expect(await screen.findByText("Cannot reach the server")).toBeTruthy()
        expect(getAuthToken()).toBe("t")
    })
})
