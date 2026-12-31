// The match score is arithmetic on checkable facts. The AI only lists what the job
// asks for and quotes the line that shows it; this file verifies and counts.
const SCORE_METHOD = "evidence-v1"

const WEIGHTS = { required: 65, preferred: 20, basics: 15 }

// Keeps + and # so that "C++" and "C#" stay different from "C".
const normalize = (value) =>
    ` ${String(value || "").toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim()} `

/** True only when the quoted words appear, whole and in order, in the candidate's own text. */
const isQuoted = (evidence, source) => {
    const quote = normalize(evidence)
    return quote.trim().length >= 2 && normalize(source).includes(quote)
}

const BASICS = [
    { label: "email address", found: (t) => /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t) },
    // At least 10 digits, so a date range such as "2024 - 2026" is not a phone number.
    { label: "phone number", found: (t) => (t.match(/\+?\d[\d ().-]{8,}\d/g) || []).some((m) => m.replace(/\D/g, "").length >= 10) },
    { label: "skills section", found: (t) => /^[ \t]*(technical |key |core )?skills\b/im.test(t) },
    { label: "experience or projects section", found: (t) => /^[ \t]*((work |professional )?(experience|employment)|(personal |academic )?projects|internships?)\b/im.test(t) },
    { label: "education section", found: (t) => /^[ \t]*(education|academic)/im.test(t) }
]

const coverage = (id, label, items) => {
    if (!items.length) return null
    const met = items.filter((item) => item.met).length
    return { id, label, weight: WEIGHTS[id], ratio: met / items.length, detail: `${met} of ${items.length} shown` }
}

const basics = (resume) => {
    // With only a typed summary there is no document to check.
    if (!resume?.trim()) return null
    const missing = BASICS.filter((check) => !check.found(resume)).map((check) => check.label)
    return {
        id: "basics",
        label: "Resume basics",
        weight: WEIGHTS.basics,
        ratio: (BASICS.length - missing.length) / BASICS.length,
        detail: missing.length ? `Not found: ${missing.join(", ")}` : "Contact details and main sections found"
    }
}

function scoreResume({ requirements, resume, selfDescription }) {
    const source = `${resume || ""}\n${selfDescription || ""}`

    const checked = requirements.map(({ name, importance, evidence }) => {
        // The AI sometimes misses a line, so the requirement's own words also count.
        const proof = [ evidence, name ].find((quote) => isQuoted(quote, source))
        return { name, importance, met: Boolean(proof), evidence: proof || "" }
    })

    const parts = [
        coverage("required", "Required by the job", checked.filter((r) => r.importance === "required")),
        coverage("preferred", "Preferred by the job", checked.filter((r) => r.importance === "preferred")),
        basics(resume)
    ].filter(Boolean)

    // A part that does not apply hands its weight to the others.
    const total = parts.reduce((sum, part) => sum + part.weight, 0)
    const breakdown = parts.map(({ ratio, weight, ...part }) => {
        const max = (weight / total) * 100
        return { ...part, earned: Math.round(ratio * max * 10) / 10, max: Math.round(max * 10) / 10 }
    })
    const matchScore = Math.round(parts.reduce((sum, part) => sum + part.ratio * part.weight, 0) / total * 100)

    return {
        matchScore,
        scoreMethod: SCORE_METHOD,
        scoreBreakdown: breakdown,
        requirements: checked,
        // Gaps are exactly the requirements that were not met, so the two can never disagree.
        skillGaps: checked
            .filter((r) => !r.met)
            .map((r) => ({ skill: r.name, severity: r.importance === "required" ? "high" : "medium" }))
    }
}

module.exports = { scoreResume, isQuoted, SCORE_METHOD }
