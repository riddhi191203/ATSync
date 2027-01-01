import { MotionConfig } from "framer-motion"
import { RouterProvider } from "react-router"
import { router } from "./app.routes.jsx"
import { AuthProvider } from "./features/auth/auth.context.jsx"
import { InterviewProvider } from "./features/interview/interview.context.jsx"
import Toaster from "./ui/Toaster.jsx"
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"

// Reset links carry a secret token, which must not reach analytics.
const hideResetToken = (event) => ({ ...event, url: event.url.replace(/\/reset-password\/.*/, "/reset-password") })

function App() {
    return (
        <MotionConfig reducedMotion="user">
            <AuthProvider>
                <InterviewProvider>
                    <RouterProvider router={router} />
                    <Toaster />
                    <Analytics beforeSend={hideResetToken} />
                    <SpeedInsights beforeSend={hideResetToken} />
                </InterviewProvider>
            </AuthProvider>
        </MotionConfig>
    )
}

export default App
