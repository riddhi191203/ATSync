import { useContext } from "react"
import { AuthContext } from "../auth/auth.context"
import Protected from "../auth/components/Protected"
import Dashboard from "../dashboard/Dashboard"
import AppLayout from "../../ui/AppLayout"
import { getAuthToken } from "../../lib/api.client"
import Landing from "./Landing"

// "/" is the landing page for visitors and the dashboard for signed-in users.
// Visitors have no token, so they see the page without waiting for the API.
const Root = () => {
    const { user } = useContext(AuthContext)
    return user || getAuthToken()
        ? <Protected><AppLayout><Dashboard /></AppLayout></Protected>
        : <Landing />
}

export default Root
