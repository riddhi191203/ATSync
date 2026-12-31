import api from "../../../lib/api.client"

export async function register({ username, email, password }) {
    const response = await api.post("/api/auth/register", {
        username, email, password
    })
    return response.data
}

export async function login({ email, password }) {
    const response = await api.post("/api/auth/login", {
        email, password
    })
    return response.data
}

export async function logout() {
    const response = await api.post("/api/auth/logout")
    return response.data
}

export async function deleteAccount({ password }) {
    await api.delete("/api/auth/account", { data: { password } })
}

export async function getMe() {
    const response = await api.get("/api/auth/get-me")
    return response.data
}

export async function forgotPassword({ email }) {
    const response = await api.post("/api/auth/forgot-password", { email })
    return response.data
}

export async function resetPassword({ userId, token, newPassword }) {
    const response = await api.post("/api/auth/reset-password", { userId, token, newPassword })
    return response.data
}
