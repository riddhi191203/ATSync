import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { Monitor, Moon, Sun } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import PageHeader from "../../../ui/PageHeader"
import { Alert } from "../../../ui/Status"
import { setTheme, themeChoice } from "../../../ui/theme"
import { eyebrow, field, textLink } from "../../../ui/styles"
import { useAuth } from "../hooks/useAuth"

const THEMES = [
    ["light", "Light", Sun],
    ["dark", "Dark", Moon],
    ["system", "Match system", Monitor],
]

const Section = ({ id, index, title, children, className = "" }) => (
    <section
        aria-labelledby={id}
        className={`grid gap-4 border-t border-line py-7 first:border-t-0 first:pt-0 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 ${className}`}
    >
        <div>
            <p className={eyebrow}>{index}</p>
            <h2 id={id} className="mt-1 font-display text-2xl leading-tight text-fg">
                {title}
            </h2>
        </div>
        <div className="max-w-lg text-sm">{children}</div>
    </section>
)

const Appearance = () => {
    const [choice, setChoice] = useState(themeChoice)

    return (
        <fieldset>
            <legend className="text-xs text-muted">Theme preference, saved locally on this device</legend>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {THEMES.map((item) => {
                    const [value, label] = item
                    const ThemeIcon = item[2]
                    const active = choice === value
                    return (
                        <label
                            key={value}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-link focus-within:ring-offset-1 ${
                                active
                                    ? "border-primary bg-accent-soft text-fg"
                                    : "border-line bg-card text-fg-soft hover:border-line-strong"
                            }`}
                        >
                            <input
                                type="radio"
                                name="theme"
                                value={value}
                                checked={active}
                                onChange={() => {
                                    setTheme(value)
                                    setChoice(value)
                                }}
                                className="sr-only"
                            />
                            <ThemeIcon className={`h-4 w-4 ${active ? "text-link" : "text-muted"}`} aria-hidden="true" />
                            <span>{label}</span>
                        </label>
                    )
                })}
            </div>
        </fieldset>
    )
}

const Account = () => {
    useSeo({
        title: "Account",
        description: "Your account.",
        canonicalPath: "/account",
        robots: "noindex,nofollow",
    })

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
            navigate(0)
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.")
            setBusy(false)
        }
    }

    return (
        <div className="max-w-4xl">
            <PageHeader
                eyebrow="Settings Ledger"
                title="Account"
                description="Profile details, appearance preferences, connected services and data control."
            />

            <div>
                <Section id="profile-heading" index="01" title="Profile">
                    <dl className="divide-y divide-line rounded-lg border border-line bg-card">
                        <div className="px-4 py-3">
                            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">Name</dt>
                            <dd className="mt-1 break-words font-medium text-fg">{user.username}</dd>
                        </div>
                        <div className="px-4 py-3">
                            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">Email</dt>
                            <dd className="mt-1 break-words font-mono text-xs text-fg">{user.email}</dd>
                        </div>
                    </dl>
                </Section>

                <Section id="appearance-heading" index="02" title="Appearance">
                    <Appearance />
                </Section>

                <Section id="security-heading" index="03" title="Security">
                    <p className="text-muted">To change your password, request a time-limited reset link by email.</p>
                    <Link to="/forgot-password" className={`mt-2.5 ${textLink}`}>
                        Send a reset link →
                    </Link>
                </Section>

                <Section id="integrations-heading" index="04" title="Connected services">
                    <p className="text-muted">Public GitHub repositories are read to populate your portfolio.</p>
                    <Link to="/portfolio" className={`mt-2.5 ${textLink}`}>
                        Manage in Portfolio →
                    </Link>
                </Section>

                <Section id="privacy-heading" index="05" title="Privacy">
                    <p className="leading-relaxed text-muted">
                        The text extracted from resumes you save is kept, not the original PDF files. Analysis, rewrite suggestions, practice feedback and Copilot questions are sent to Google’s Gemini.
                    </p>
                </Section>

                <Section id="delete-heading" index="06 · Caution" title="Delete account" className="border-danger/35">
                    <p className="leading-relaxed text-muted">
                        This permanently removes your account along with all reports, resumes, applications, skills, practice sessions, Copilot chats and portfolio records.
                    </p>
                    <form onSubmit={submit} className="mt-4 rounded-lg border border-danger/30 bg-danger-soft/40 p-5">
                        <label className="block font-medium text-fg">
                            Your password
                            <input
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`mt-1.5 font-normal ${field}`}
                            />
                        </label>
                        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-fg-soft">
                            <input
                                type="checkbox"
                                checked={sure}
                                onChange={(e) => setSure(e.target.checked)}
                                className="mt-0.5 h-4 w-4 accent-danger"
                            />
                            I understand this cannot be undone
                        </label>
                        <Alert message={error} className="mt-4" />
                        <button
                            type="submit"
                            disabled={!sure || !password || busy}
                            className="mt-4 cursor-pointer rounded-md bg-danger-solid px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {busy ? "Deleting..." : "Delete my account"}
                        </button>
                    </form>
                </Section>
            </div>
        </div>
    )
}

export default Account
