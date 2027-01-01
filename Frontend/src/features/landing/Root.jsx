import { useContext } from "react"
import { Navigate } from "react-router"
import { AuthContext } from "../auth/auth.context"
import { getAuthToken } from "../../lib/api.client"
import Landing from "./Landing"

// "/" is the landing page for visitors; signed-in users go to their dashboard.
// Visitors have no token, so they see the page without waiting for the API.
const Root = () => {
    const { user } = useContext(AuthContext)
    return user || getAuthToken() ? <Navigate to="/dashboard" replace /> : <Landing />
}

export default Root
