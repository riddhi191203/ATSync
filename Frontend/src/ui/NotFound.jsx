import { Link } from "react-router"
import { ArrowLeft } from "lucide-react"
import Logo from "../shared/Logo"
import { useSeo } from "../shared/seo/useSeo"
import { eyebrow, primary } from "./styles"

const NotFound = () => {
    useSeo({
        title: "Page not found",
        description: "There is no page at this address.",
        canonicalPath: "/",
        robots: "noindex,nofollow",
    })

    return (
        <main className="editorial-grid flex min-h-screen flex-col items-center justify-center bg-page px-6 text-center text-fg">
            <div className="w-full max-w-md border-y border-line-strong bg-card px-8 py-12 sheet-shadow">
                <div className="mb-6 flex justify-center text-xl">
                    <Logo />
                </div>
                <p className={eyebrow}>Error · Missing route</p>
                <p className="mt-2 font-display text-[6rem] leading-none text-fg">404</p>
                <h1 className="mt-3 font-display text-3xl text-fg">Page not found</h1>
                <p className="mt-2 text-sm text-muted">
                    There is no page at this address. Check the URL or return to the workspace.
                </p>
                <Link to="/" className={`mt-7 ${primary}`}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Go to the home page
                </Link>
            </div>
        </main>
    )
}

export default NotFound
