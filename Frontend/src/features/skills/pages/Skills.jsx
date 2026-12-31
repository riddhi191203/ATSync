import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router"
import { useSeo } from "../../../shared/seo/useSeo"
import ConfirmButton from "../../../ui/ConfirmButton"
import { Alert, ErrorState, Loading } from "../../../ui/Status"
import * as api from "../services/skills.api"

const LEVELS = [ [ "", "Level not set" ], [ "beginner", "Beginner" ], [ "intermediate", "Intermediate" ], [ "advanced", "Advanced" ] ]
const field = "rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
const panel = "rounded-2xl border border-slate-800 bg-[#0f172a] p-6"
const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."

const ReportLink = ({ item }) => (
    <Link to={`/interview/${item.reportId}`} className="text-sky-400 hover:text-sky-300">{item.reportTitle}</Link>
)

const Skills = () => {
    useSeo({ title: "Skills", description: "Your skills and what jobs ask for.", canonicalPath: "/skills", robots: "noindex,nofollow" })

    const [data, setData] = useState(null)
    const [error, setError] = useState("")
    const [name, setName] = useState("")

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
        if (await run(() => api.addSkill({ name }))) setName("")
    }

    if (!data) {
        return error
            ? <ErrorState title="Could not load your skills" text={error} onRetry={load} />
            : <Loading title="Loading skills..." />
    }

    const { skills, suggestions, gaps } = data

    return (
        <>
            <h1 className="text-3xl font-black tracking-tight">Skills</h1>
            <p className="mt-2 max-w-xl text-slate-400">What you can do, and what the jobs you analysed asked for that your resume did not show.</p>

            <Alert message={error} className="mt-6" />

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <section aria-label="My skills" className={panel}>
                    <h2 className="text-lg font-semibold">My skills <span className="text-slate-500">{skills.length}</span></h2>

                    <form onSubmit={add} className="mt-4 flex gap-3">
                        <input aria-label="New skill" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Add a skill" className={`min-w-0 flex-1 ${field}`} />
                        <button type="submit" className="cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400">Add</button>
                    </form>

                    {skills.length === 0 && <p className="mt-4 text-sm text-slate-500">No skills listed yet.</p>}
                    <ul className="mt-2 divide-y divide-slate-800">
                        {skills.map((skill) => (
                            <li key={skill._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="break-words font-medium">{skill.name}</p>
                                    {skill.evidence && <p className="break-words text-xs text-slate-500">From your resume: “{skill.evidence}”</p>}
                                </div>
                                <div className="flex flex-wrap items-center gap-4">
                                    <select aria-label={`Level for ${skill.name}`} value={skill.level} onChange={(e) => run(() => api.setLevel(skill._id, e.target.value))} className={field}>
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
                        {gaps.length === 0 && <p className="mt-3 text-sm text-slate-500">No gaps found. Analyse a job to see what it asks for.</p>}
                        <ul className="mt-2 divide-y divide-slate-800">
                            {gaps.map((gap) => (
                                <li key={gap.key} className="py-3">
                                    <p className="break-words font-medium">{gap.name}</p>
                                    <p className="text-xs text-slate-500">
                                        Missing in {gap.reports} {gap.reports === 1 ? "report" : "reports"}. Latest: <ReportLink item={gap} />
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {suggestions.length > 0 && (
                        <section aria-label="Suggested skills" className={panel}>
                            <h2 className="text-lg font-semibold">Found in your resume</h2>
                            <ul className="mt-2 divide-y divide-slate-800">
                                {suggestions.map((item) => (
                                    <li key={item.key} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <p className="break-words font-medium">{item.name}</p>
                                            <p className="break-words text-xs text-slate-500">From <ReportLink item={item} /></p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-label={`Add ${item.name}`}
                                            onClick={() => run(() => api.addSkill({ name: item.name, reportId: item.reportId }))}
                                            className="cursor-pointer text-sm font-semibold text-sky-400 hover:text-sky-300"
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
