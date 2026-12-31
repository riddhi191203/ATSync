import { useState } from "react"
import { useNavigate } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import { Alert } from "../../../ui/Status"
import { useAuth } from "../hooks/useAuth"

const panel = "mt-8 max-w-xl rounded-2xl border bg-[#0f172a] p-6"

const Account = () => {
    useSeo({ title: "Account", description: "Your account.", canonicalPath: "/account", robots: "noindex,nofollow" })

    const { user, handleDeleteAccount } = useAuth()
    const navigate = useNavigate()
    const [password, setPassword] = useState("")
    const [sure, setSure] = useState(false)
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    const submit = async (event) => {
        event.preventDefault()
        setError("")
        setBusy(true)
        try {
            await handleDeleteAccount(password)
            // A full load, so nothing fetched for the deleted account stays in memory.
            navigate(0)
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.")
            setBusy(false)
        }
    }

    return (
        <>
            <h1 className="text-3xl font-black tracking-tight">Account</h1>

            <dl className={`${panel} border-slate-800 text-sm`}>
                <dt className="text-slate-500">Name</dt>
                <dd className="break-words">{user.username}</dd>
                <dt className="mt-4 text-slate-500">Email</dt>
                <dd className="break-words">{user.email}</dd>
            </dl>

            <section aria-labelledby="delete-heading" className={`${panel} border-rose-500/30`}>
                <h2 id="delete-heading" className="text-lg font-semibold">Delete account</h2>
                <p className="mt-2 text-sm text-slate-400">
                    This removes your account and your reports, resumes, applications, skills, practice sessions, Copilot chats and
                    portfolio. It cannot be undone.
                </p>
                <form onSubmit={submit} className="mt-4">
                    <label className="block text-sm text-slate-300">
                        Your password
                        <input
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-rose-500"
                        />
                    </label>
                    <label className="mt-4 flex items-start gap-2 text-sm text-slate-300">
                        <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-0.5 h-4 w-4 accent-rose-500" />
                        I understand this cannot be undone
                    </label>
                    <Alert message={error} className="mt-4" />
                    <button type="submit" disabled={!sure || !password || busy} className="mt-4 cursor-pointer rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60">
                        {busy ? "Deleting..." : "Delete my account"}
                    </button>
                </form>
            </section>
        </>
    )
}

export default Account
