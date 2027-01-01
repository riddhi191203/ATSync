import { Navigate } from "react-router"
import { useAuth } from "../hooks/useAuth"

// Someone already signed in has no use for these pages.
const GuestOnly = ({ children }) => {
    const { user, loading } = useAuth()
    // While a sign-in is in progress the page stays, so its errors are not lost.
    return user && !loading ? <Navigate to="/dashboard" replace /> : children
}

export default GuestOnly
