import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import { Alert } from "../../../ui/Status"
import { setTheme, themeChoice } from "../../../ui/theme"
import { field, textLink } from "../../../ui/styles"
import { useAuth } from "../hooks/useAuth"

const THEMES = [ [ "light", "Light" ], [ "dark", "Dark" ], [ "system", "Match system" ] ]

// The name of the setting beside what it holds.
const Section = ({ id, title, children, className = "" }) => (
    <section aria-labelledby={id} className={`grid gap-3 border-t border-line py-7 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10 ${className}`}>
        <h2 id={id} className="text-base font-semibold">{title}</h2>
        <div className="max-w-md text-sm">{children}</div>
    </section>
)

const Appearance = () => {
    const [choice, setChoice] = useState(themeChoice)

    return (
        <fieldset>
            <legend className="text-muted">Theme, saved on this device</legend>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {THEMES.map(([ value, label ]) => (
                    <label key={value} className="flex min-h-6 cursor-pointer items-center gap-2">
                        <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => { setTheme(value); setChoice(value) }} className="h-4 w-4 accent-primary" />
                        {label}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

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
        <div className="max-w-3xl">
            <PageHeader title="Account" description="Your profile, appearance and data." />

            <div>
                <Section id="profile-heading" title="Profile">
                    <dl>
                        <dt className="text-muted">Name</dt>
                        <dd className="break-words">{user.username}</dd>
                        <dt className="mt-3 text-muted">Email</dt>
                        <dd className="break-words">{user.email}</dd>
                    </dl>
                </Section>

                <Section id="appearance-heading" title="Appearance"><Appearance /></Section>

                <Section id="security-heading" title="Security">
                    <p className="text-muted">To change your password, ask for a reset link by email.</p>
                    <Link to="/forgot-password" className={`mt-2 ${textLink}`}>Send a reset link</Link>
                </Section>

                <Section id="integrations-heading" title="Connected services">
                    <p className="text-muted">GitHub public repositories are read for your portfolio.</p>
                    <Link to="/portfolio" className={`mt-2 ${textLink}`}>Manage in Portfolio</Link>
                </Section>

                <Section id="privacy-heading" title="Privacy">
                    <p className="text-muted">
                        The text of resumes you save is kept, not the PDF files. Analysis, suggestions, practice feedback and Copilot questions
                        are sent to Google’s Gemini.
                    </p>
                </Section>

                <Section id="delete-heading" title="Delete account" className="border-danger/40">
                    <p className="text-muted">
                        This removes your account and your reports, resumes, applications, skills, practice sessions, Copilot chats and
                        portfolio. It cannot be undone.
                    </p>
                    <form onSubmit={submit} className="mt-4">
                        <label className="block text-fg-soft">
                            Your password
                            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`mt-1.5 ${field}`} />
                        </label>
                        <label className="mt-4 flex items-start gap-2 text-fg-soft">
                            <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-0.5 h-4 w-4 accent-danger" />
                            I understand this cannot be undone
                        </label>
                        <Alert message={error} className="mt-4" />
                        <button type="submit" disabled={!sure || !password || busy} className="mt-4 cursor-pointer rounded-lg bg-danger-solid px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                            {busy ? "Deleting..." : "Delete my account"}
                        </button>
                    </form>
                </Section>
            </div>
        </div>
    )
}

export default Account
