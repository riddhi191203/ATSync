import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { Plus, Search } from "lucide-react"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import * as api from "../services/skills.api"
import { toast } from "../../../ui/toast"
import { control, eyebrow, panel, primary, textLink } from "../../../ui/styles"

const LEVELS = [
    ["", "Level not set"],
    ["beginner", "Beginner"],
    ["intermediate", "Intermediate"],
    ["advanced", "Advanced"],
]
const DEPTH = { beginner: 1, intermediate: 2, advanced: 3 }

const Meter = ({ level }) => (
    <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3].map((n) => (
            <span
                key={n}
                className={`h-2.5 w-4 rounded-[2px] ${n <= (DEPTH[level] ?? 0) ? "bg-primary" : "bg-line"}`}
            />
        ))}
    </span>
)
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const ReportLink = ({ item }) => (
    <Link to={`/interview/${item.reportId}`} className="inline-block min-h-6 break-words text-link hover:underline">
        {item.reportTitle}
    </Link>
)

const Skills = () => {
    useSeo({
        title: "Skills",
        description: "Your skills and what jobs ask for.",
        canonicalPath: "/skills",
        robots: "noindex,nofollow",
    })

    const [data, setData] = useState(null)
    const [error, setError] = useState("")
    const [name, setName] = useState("")
    const [query, setQuery] = useState("")

    const load = useCallback(
        () =>
            api.listSkills()
                .then((result) => {
                    setData(result)
                    setError("")
                })
                .catch((err) => setError(message(err))),
        []
    )

    useEffect(() => {
        load()
    }, [load])

    const run = async (action) => {
        setError("")
        try {
            await action()
            await load()
            return true
        } catch (err) {
            setError(message(err))
            return false
        }
    }

    const add = async (event) => {
        event.preventDefault()
        if (!name.trim()) return setError("Type a skill first.")
        if (await run(() => api.addSkill({ name }))) {
            toast("Skill added.")
            setName("")
        }
    }

    if (!data) {
        return error
            ? <ErrorState title="Could not load your skills" text={error} onRetry={load} />
            : <PageSkeleton label="Loading skills" />
    }

    const { skills, suggestions, gaps } = data
    const wanted = query.trim().toLowerCase()
    const listed = skills.filter((skill) => !wanted || skill.name.toLowerCase().includes(wanted))
    const most = Math.max(1, ...gaps.map((gap) => gap.reports))

    return (
        <>
            <PageHeader
                eyebrow="Capability Matrix"
                title="Skills"
                description="Track what you know with confidence levels alongside the skills target jobs repeatedly ask for that your resume omits."
            />

            <Alert message={error} className="mb-6" />

            {skills.length > 0 && (
                <div className="mb-6 overflow-hidden rounded-lg border border-line bg-line">
                    <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                        {["advanced", "intermediate", "beginner", ""].map((level) => (
                            <div key={level} className="bg-card px-5 py-4">
                                <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                                    <Meter level={level} />
                                </dt>
                                <dd className="mt-3 font-display text-4xl leading-none text-fg">
                                    {skills.filter((skill) => (skill.level || "") === level).length}
                                </dd>
                                <p className="mt-1 text-xs text-fg-soft">
                                    {level ? LEVELS.find(([value]) => value === level)[1] : "Level not set"}
                                </p>
                            </div>
                        ))}
                    </dl>
                </div>
            )}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <section aria-label="My skills" className={panel}>
                    <div className="flex items-baseline justify-between gap-2">
                        <div>
                            <p className={eyebrow}>Inventory</p>
                            <h2 className="mt-0.5 font-display text-2xl text-fg">
                                My skills <span className="font-mono text-sm text-muted">({skills.length})</span>
                            </h2>
                        </div>
                    </div>

                    <form onSubmit={add} className="mt-4 flex gap-2.5">
                        <input
                            aria-label="New skill"
                            value={name}
                            maxLength={60}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Add a skill…"
                            className={`min-w-0 flex-1 ${control}`}
                        />
                        <button type="submit" className={primary}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Add
                        </button>
                    </form>

                    {skills.length > 5 && (
                        <div className="relative mt-3">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                            <input
                                type="search"
                                aria-label="Search my skills"
                                placeholder="Search my skills…"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className={`w-full pl-9 ${control}`}
                            />
                        </div>
                    )}

                    {skills.length === 0 && (
                        <p className="mt-5 text-sm text-muted">No skills listed yet.</p>
                    )}
                    {skills.length > 0 && listed.length === 0 && (
                        <p className="mt-5 text-sm text-muted">None of your skills match that.</p>
                    )}

                    <ul className="mt-4 divide-y divide-line border-t border-line">
                        {listed.map((skill) => (
                            <li key={skill._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                                <div className="min-w-0">
                                    <p className="break-words font-semibold text-fg">{skill.name}</p>
                                    {skill.evidence ? (
                                        <p className="mt-0.5 break-words text-xs text-muted">
                                            From your resume: <span className="marked">“{skill.evidence}”</span>
                                        </p>
                                    ) : (
                                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                                            Added manually
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Meter level={skill.level} />
                                    <select
                                        aria-label={`Level for ${skill.name}`}
                                        value={skill.level}
                                        onChange={(e) => run(() => api.setLevel(skill._id, e.target.value))}
                                        className={`${control} !py-1.5 text-xs`}
                                    >
                                        {LEVELS.map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                    <ConfirmButton
                                        label="Remove"
                                        question={`Remove ${skill.name}?`}
                                        onConfirm={() => run(() => api.deleteSkill(skill._id))}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="space-y-6">
                    <section aria-label="Skill gaps" className={panel}>
                        <p className={eyebrow}>Gap signals</p>
                        <h2 className="mt-0.5 font-display text-2xl text-fg">Skill gaps</h2>
                        {gaps.length === 0 && (
                            <p className="mt-3 text-sm text-muted">
                                Nothing is missing beyond the skills in your list. Analyse more jobs to find new gaps.
                            </p>
                        )}
                        <ul className="mt-3 divide-y divide-line border-t border-line">
                            {gaps.map((gap) => (
                                <li key={gap.key} className="py-3.5">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <p className="break-words font-semibold text-fg">{gap.name}</p>
                                        <span className="shrink-0 font-mono text-[10px] text-danger">
                                            {gap.reports} {gap.reports === 1 ? "report" : "reports"}
                                        </span>
                                    </div>
                                    <div aria-hidden="true" className="my-2 h-2 rounded-[2px] bg-subtle">
                                        <div
                                            className="hatched h-2 rounded-[2px]"
                                            style={{ width: `${(gap.reports / most) * 100}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted">
                                        Missing in {gap.reports} {gap.reports === 1 ? "report" : "reports"}. Latest:{" "}
                                        <ReportLink item={gap} />
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {suggestions.length > 0 && (
                        <section aria-label="Suggested skills" className={panel}>
                            <p className={eyebrow}>Auto-detected</p>
                            <h2 className="mt-0.5 font-display text-2xl text-fg">Found in your resume</h2>
                            <ul className="mt-3 divide-y divide-line border-t border-line">
                                {suggestions.map((item) => (
                                    <li key={item.key} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <p className="break-words font-medium text-fg">{item.name}</p>
                                            <p className="break-words text-xs text-muted">
                                                From <ReportLink item={item} />
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-label={`Add ${item.name}`}
                                            onClick={() => run(() => api.addSkill({ name: item.name, reportId: item.reportId }))}
                                            className={`shrink-0 ${textLink}`}
                                        >
                                            + Add
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            </div>
        </>
    )
}

export default Skills
