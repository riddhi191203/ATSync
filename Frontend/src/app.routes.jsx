import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import Protected from "./features/auth/components/Protected";
import Root from "./features/landing/Root";
import Interview from "./features/interview/pages/Interview";
import Reports from "./features/interview/pages/Reports";
import AppLayout from "./ui/AppLayout";
import Resumes from "./features/resumes/pages/Resumes";
import Applications from "./features/applications/pages/Applications";
import Skills from "./features/skills/pages/Skills";
import Practice from "./features/practice/pages/Practice";
import Session from "./features/practice/pages/Session";
import Copilot from "./features/copilot/pages/Copilot";
import Portfolio from "./features/portfolio/pages/Portfolio";
import Jobs from "./features/jobs/pages/Jobs";
import Account from "./features/auth/pages/Account";
import Analyze from "./features/interview/pages/Analyze";
import NotFound from "./ui/NotFound";
import Dashboard from "./features/dashboard/Dashboard";
import GuestOnly from "./features/auth/components/GuestOnly";


export const router = createBrowserRouter([
    {
        path: "/login",
        element: <GuestOnly><Login /></GuestOnly>
    },
    {
        path: "/register",
        element: <GuestOnly><Register /></GuestOnly>
    },
    {
        path: "/signup",
        element: <GuestOnly><Register /></GuestOnly>
    },
    {
        path: "/forgot-password",
        element: <ForgotPassword />
    },
    {
        path: "/reset-password/:userId/:token",
        element: <ResetPassword />
    },
    {
        path: "/",
        element: <Root />
    },
    {
        element: <Protected><AppLayout /></Protected>,
        children: [
            { path: "/dashboard", element: <Dashboard /> },
            { path: "/reports", element: <Reports /> },
            { path: "/resumes", element: <Resumes /> },
            { path: "/jobs", element: <Jobs /> },
            { path: "/analyze", element: <Analyze /> },
            { path: "/account", element: <Account /> },
            { path: "/applications", element: <Applications /> },
            { path: "/skills", element: <Skills /> },
            { path: "/practice", element: <Practice /> },
            { path: "/practice/:sessionId", element: <Session /> },
            { path: "/copilot/:conversationId?", element: <Copilot /> },
            { path: "/portfolio", element: <Portfolio /> },
            { path: "/interview/:interviewId", element: <Interview /> }
        ]
    },
    { path: "*", element: <NotFound /> }
])
