import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState } from "../../../ui/Status"
import PageHeader from "../../../ui/PageHeader"
import { PageSkeleton } from "../../../ui/Skeleton"
import * as api from "../services/skills.api"
import { toast } from "../../../ui/toast"
import { control, panel, primary, textLink } from "../../../ui/styles"

const LEVELS = [ [ "", "Level not set" ], [ "beginner", "Beginner" ], [ "intermediate", "Intermediate" ], [ "advanced", "Advanced" ] ]
const DEPTH = { beginner: 1, intermediate: 2, advanced: 3 }
// Three marks, filled to the level you set.
const Meter = ({ level }) => (
    <span aria-hidden className="flex gap-0.5">
        {[ 1, 2, 3 ].map((n) => <span key={n} className={`h-3 w-4 rounded-[2px] ${n <= (DEPTH[level] ?? 0) ? "bg-primary" : "bg-line"}`} />)}
    </span>
)
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const ReportLink = ({ item }) => (
    <Link to={`/interview/${item.reportId}`} className="inline-block min-h-6 break-words py-1 text-link hover:underline">{item.reportTitle}</Link>
)

const Skills = () => {
    useSeo({ title: "Skills", description: "Your skills and what jobs ask for.", canonicalPath: "/skills", robots: "noindex,nofollow" })

    const [data, setData] = useState(null)
    const [error, setError] = useState("")
    const [name, setName] = useState("")
    const [query, setQuery] = useState("")

    const load = useCallback(
        () => api.listSkills()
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
            <PageHeader title="Skills" description="What you can do, and what the jobs you analysed asked for that your resume did not show." />

            <Alert message={error} className="mb-6" />

            {skills.length > 0 && (
                <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
                    {[ "advanced", "intermediate", "beginner", "" ].map((level) => (
                        <div key={level} className="bg-card px-5 py-4">
                            <dt className="flex items-center gap-2 text-sm text-fg-soft"><Meter level={level} />{level ? LEVELS.find(([ value ]) => value === level)[1] : "Level not set"}</dt>
                            <dd className="mt-1 font-display text-2xl font-semibold">{skills.filter((skill) => (skill.level || "") === level).length}</dd>
                        </div>
                    ))}
                </dl>
            )}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <section aria-label="My skills" className={panel}>
                    <h2 className="text-lg font-semibold">My skills <span className="text-muted">{skills.length}</span></h2>

                    <form onSubmit={add} className="mt-4 flex gap-3">
                        <input aria-label="New skill" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Add a skill" className={`min-w-0 flex-1 ${control}`} />
                        <button type="submit" className={primary}>Add</button>
                    </form>

                    {skills.length > 5 && (
                        <input type="search" aria-label="Search my skills" placeholder="Search my skills" value={query} onChange={(e) => setQuery(e.target.value)} className={`mt-3 w-full ${control}`} />
                    )}
                    {skills.length === 0 && <p className="mt-4 text-sm text-muted">No skills listed yet.</p>}
                    {skills.length > 0 && listed.length === 0 && <p className="mt-4 text-sm text-muted">None of your skills match that.</p>}
                    <ul className="mt-2 divide-y divide-line">
                        {listed.map((skill) => (
                            <li key={skill._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="break-words font-medium">{skill.name}</p>
                                    {skill.evidence
                                        ? <p className="break-words text-xs text-muted">From your resume: “{skill.evidence}”</p>
                                        : <p className="text-xs text-muted">Added by you</p>}
                                </div>
                                <div className="flex flex-wrap items-center gap-4">
                                    <Meter level={skill.level} />
                                    <select aria-label={`Level for ${skill.name}`} value={skill.level} onChange={(e) => run(() => api.setLevel(skill._id, e.target.value))} className={control}>
                                        {LEVELS.map(([ value, label ]) => <option key={value} value={value}>{label}</option>)}
                                    </select>
                                    <ConfirmButton label="Remove" question={`Remove ${skill.name}?`} onConfirm={() => run(() => api.deleteSkill(skill._id))} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="space-y-6">
                    <section aria-label="Skill gaps" className={panel}>
                        <h2 className="text-lg font-semibold">Skill gaps</h2>
                        {gaps.length === 0 && <p className="mt-3 text-sm text-muted">No gaps found. Analyse a job to see what it asks for.</p>}
                        <ul className="mt-2 divide-y divide-line">
                            {gaps.map((gap) => (
                                <li key={gap.key} className="py-3">
                                    <p className="break-words font-medium">{gap.name}</p>
                                    <div aria-hidden className="my-1.5 h-1.5 rounded-full bg-subtle">
                                        <div className="hatched h-1.5 rounded-full" style={{ width: `${(gap.reports / most) * 100}%` }} />
                                    </div>
                                    <p className="text-xs text-muted">
                                        Missing in {gap.reports} {gap.reports === 1 ? "report" : "reports"}. Latest: <ReportLink item={gap} />
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {suggestions.length > 0 && (
                        <section aria-label="Suggested skills" className={panel}>
                            <h2 className="text-lg font-semibold">Found in your resume</h2>
                            <ul className="mt-2 divide-y divide-line">
                                {suggestions.map((item) => (
                                    <li key={item.key} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <p className="break-words font-medium">{item.name}</p>
                                            <p className="break-words text-xs text-muted">From <ReportLink item={item} /></p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-label={`Add ${item.name}`}
                                            onClick={() => run(() => api.addSkill({ name: item.name, reportId: item.reportId }))}
                                            className={textLink}
                                        >
                                            Add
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
