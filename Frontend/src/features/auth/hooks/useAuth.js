import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, deleteAccount } from "../services/auth.api";
import { clearAuthToken, setAuthToken } from "../../../lib/api.client";



export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading, sessionError, setSessionError } = context


    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            if (data?.token) {
                setAuthToken(data.token)
            }
            setUser(data.user)
            setSessionError(false)
            return data
        } catch (err) {
            clearAuthToken()
            throw err
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            if (data?.token) {
                setAuthToken(data.token)
            }
            setUser(data.user)
            return data
        } catch (err) {
            clearAuthToken()
            throw err
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
            clearAuthToken()
        } catch {
            setUser(null)
            clearAuthToken()
        } finally {
            setLoading(false)
        }
    }

    // Leaves the session alone unless the account really went, and does not set
    // `loading`, which would take the page and its error message away.
    const handleDeleteAccount = async (password) => {
        await deleteAccount({ password })
        clearAuthToken()
        setUser(null)
    }

    return { user, loading, sessionError, handleRegister, handleLogin, handleLogout, handleDeleteAccount }
}
