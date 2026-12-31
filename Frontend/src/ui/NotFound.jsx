import { Link } from "react-router"
import Logo from "../shared/Logo"
import { useSeo } from "../shared/seo/useSeo"
import { primary } from "./styles"

const NotFound = () => {
    useSeo({ title: "Page not found", description: "There is no page at this address.", canonicalPath: "/", robots: "noindex,nofollow" })

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-2xl font-bold"><Logo /></p>
            <h1 className="text-2xl font-semibold">Page not found</h1>
            <p className="text-sm text-muted">There is no page at this address.</p>
            <Link to="/" className={primary}>Go to the home page</Link>
        </main>
    )
}

export default NotFound
