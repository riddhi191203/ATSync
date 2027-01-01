import { Link } from "react-router"
import Logo from "../../../shared/Logo"
import ThemeToggle from "../../../ui/ThemeToggle"
import ReportPreview from "../../landing/ReportPreview"

/** The form on one side; on wide screens, what the product makes on the other. */
const AuthLayout = ({ title, text, children }) => (
    <div className="grid min-h-screen bg-page text-fg lg:grid-cols-2">
        <aside data-theme="dark" className="relative hidden flex-col justify-between overflow-hidden bg-page p-10 text-fg lg:flex xl:p-14">
            <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary/25 blur-[120px]" />
            <Link to="/" className="relative w-fit text-2xl font-bold tracking-tight"><Logo /></Link>
            <div className="relative mx-auto w-full max-w-md py-8">
                <p className="mb-6 text-2xl font-semibold tracking-tight text-balance">See what a job asks for that your resume does not show.</p>
                <ReportPreview />
            </div>
            <p className="relative text-xs text-muted">The preview shows made-up data.</p>
        </aside>

        <main className="flex flex-col px-4 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-3">
                <Link to="/" className="text-xl font-bold tracking-tight lg:invisible"><Logo /></Link>
                <ThemeToggle />
            </div>
            <div className="page-enter m-auto w-full max-w-sm py-10">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {text && <p className="mt-2 text-sm text-muted">{text}</p>}
                <div className="mt-6">{children}</div>
            </div>
        </main>
    </div>
)

export default AuthLayout
