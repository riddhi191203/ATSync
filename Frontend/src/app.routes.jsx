import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import Protected from "./features/auth/components/Protected";
import Root from "./features/landing/Root";
import AppLayout from "./ui/AppLayout";
import NotFound from "./ui/NotFound";
import GuestOnly from "./features/auth/components/GuestOnly";


// Each signed-in page is fetched when it is first opened, not with the landing page.
const Interview = lazy(() => import("./features/interview/pages/Interview"));
const Reports = lazy(() => import("./features/interview/pages/Reports"));
const Resumes = lazy(() => import("./features/resumes/pages/Resumes"));
const Applications = lazy(() => import("./features/applications/pages/Applications"));
const Skills = lazy(() => import("./features/skills/pages/Skills"));
const Practice = lazy(() => import("./features/practice/pages/Practice"));
const Session = lazy(() => import("./features/practice/pages/Session"));
const Copilot = lazy(() => import("./features/copilot/pages/Copilot"));
const Portfolio = lazy(() => import("./features/portfolio/pages/Portfolio"));
const Jobs = lazy(() => import("./features/jobs/pages/Jobs"));
const Account = lazy(() => import("./features/auth/pages/Account"));
const Analyze = lazy(() => import("./features/interview/pages/Analyze"));
const Dashboard = lazy(() => import("./features/dashboard/Dashboard"));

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
