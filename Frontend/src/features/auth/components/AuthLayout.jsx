import { Link } from "react-router"
import Logo from "../../../shared/Logo"
import ThemeToggle from "../../../ui/ThemeToggle"
import { eyebrow } from "../../../ui/styles"
import ReportPreview from "../../landing/ReportPreview"

/** Editorial split-screen auth studio: deep obsidian proof desk left, archival paper form right. */
const AuthLayout = ({ title, text, children }) => (
    <div className="grid min-h-screen bg-page text-fg lg:grid-cols-[1.08fr_0.92fr]">
        <aside
            data-theme="dark"
            className="editorial-grid relative hidden flex-col justify-between overflow-hidden border-r border-line bg-page p-10 text-fg lg:flex xl:p-14"
        >
            <div className="relative flex items-center justify-between">
                <Link to="/" className="w-fit text-xl tracking-tight">
                    <Logo />
                </Link>
                <span className={eyebrow}>Career Proof Desk</span>
            </div>

            <div className="relative mx-auto w-full max-w-lg py-10">
                <p className={`mb-3 ${eyebrow}`}>Why ATSync</p>
                <p className="mb-8 font-display text-4xl leading-[1.06] text-balance xl:text-[2.75rem]">
                    Every claim checked against your{" "}
                    <em className="italic text-link">own words.</em>
                </p>
                <ReportPreview stacked />
            </div>

            <p className="relative font-mono text-[11px] text-muted">
                PDF text stays in your account · Files are never stored
            </p>
        </aside>

        <main className="flex flex-col bg-page px-5 py-6 sm:px-10">
            <div className="flex items-center justify-between gap-3">
                <Link to="/" className="text-lg tracking-tight lg:invisible">
                    <Logo />
                </Link>
                <ThemeToggle />
            </div>
            <div className="page-enter m-auto w-full max-w-[24rem] py-10">
                <p className={eyebrow}>Account access</p>
                <h1 className="mt-2 font-display text-4xl leading-[1.05] text-fg">{title}</h1>
                {text && <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>}
                <div className="mt-7 border-t border-line pt-6">{children}</div>
            </div>
            <p className="text-center font-mono text-[11px] text-muted lg:text-left">
                © {new Date().getFullYear()} ATSync AI
            </p>
        </main>
    </div>
)

export default AuthLayout
