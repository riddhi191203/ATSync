import { useContext } from "react"
import { AuthContext } from "../auth/auth.context"
import { useAuth } from "../auth/hooks/useAuth"
import Protected from "../auth/components/Protected"
import Home from "../interview/pages/Home"
import { getAuthToken } from "../../lib/api.client"
import Landing from "./Landing"

// "/" is the landing page for visitors and the dashboard for signed-in users.
// Visitors have no token, so they see the page without waiting for the API.
const Dashboard = () => {
    useAuth() // restores the session
    return <Protected><Home /></Protected>
}

const Root = () => {
    const { user } = useContext(AuthContext)
    return user || getAuthToken() ? <Dashboard /> : <Landing />
}

export default Root
