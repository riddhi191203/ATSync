// The AI supplies resume *data* only. All markup comes from this file, and every
// value is escaped, so nothing a user or job advert writes can become HTML.
const { z } = require("zod")

const text = z.string().trim()
const texts = z.array(text)

// Built fresh each time: a reused schema object becomes a "$ref", which Gemini rejects.
const entry = () => z.object({
    title: text,
    subtitle: text,
    dates: text,
    bullets: z.array(text)
})

const resumeSchema = z.object({
    name: text,
    headline: text,
    contact: texts,
    summary: text,
    skills: z.array(z.object({ category: text, items: z.array(text) })),
    experience: z.array(entry()),
    projects: z.array(entry()),
    education: z.array(entry()),
    additional: z.array(z.object({ heading: text, items: z.array(text) }))
})

const parseResume = (raw) =>
    resumeSchema
        .refine(
            (r) => r.summary || r.skills.length || r.experience.length || r.projects.length || r.education.length,
            "The resume has no content"
        )
        .parse(raw)

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c])

const present = (values) => values.filter(Boolean).map(escapeHtml)

const list = (items) => {
    const clean = present(items)
    return clean.length ? `<ul>${clean.map((item) => `<li>${item}</li>`).join("")}</ul>` : ""
}

const section = (heading, body) => (body ? `<section><h2>${escapeHtml(heading)}</h2>${body}</section>` : "")

const entries = (items) => items.map((item) => `<div class="entry">
<div class="row"><h3>${escapeHtml(item.title)}</h3><span>${escapeHtml(item.dates)}</span></div>
${item.subtitle ? `<p class="subtitle">${escapeHtml(item.subtitle)}</p>` : ""}
${list(item.bullets)}
</div>`).join("")

// One column, real headings and plain text: easy for applicant tracking systems to read.
const renderResumeHtml = (resume) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<style>
body { margin: 0; font: 10.5pt/1.45 Arial, Helvetica, sans-serif; color: #111; overflow-wrap: anywhere; }
h1 { margin: 0; font-size: 20pt; }
h2 { margin: 14px 0 6px; padding-bottom: 2px; border-bottom: 1px solid #999; font-size: 11pt; text-transform: uppercase; letter-spacing: .04em; break-after: avoid; }
h3 { margin: 0; font-size: 10.5pt; }
p { margin: 2px 0; }
ul { margin: 3px 0 0; padding-left: 16px; }
.entry { margin-bottom: 8px; break-inside: avoid; }
.row { display: flex; justify-content: space-between; gap: 12px; }
.row span { white-space: nowrap; }
.subtitle { font-style: italic; }
</style>
</head>
<body>
<header>
${resume.name ? `<h1>${escapeHtml(resume.name)}</h1>` : ""}
${resume.headline ? `<p>${escapeHtml(resume.headline)}</p>` : ""}
<p>${present(resume.contact).join(" | ")}</p>
</header>
${section("Summary", resume.summary ? `<p>${escapeHtml(resume.summary)}</p>` : "")}
${section("Skills", resume.skills.map((group) => {
        const items = present(group.items).join(", ")
        if (!items) return ""
        return `<p>${group.category ? `<strong>${escapeHtml(group.category)}:</strong> ` : ""}${items}</p>`
    }).join(""))}
${section("Experience", entries(resume.experience))}
${section("Projects", entries(resume.projects))}
${section("Education", entries(resume.education))}
${resume.additional.map((extra) => section(extra.heading || "Additional", list(extra.items))).join("")}
</body>
</html>`

module.exports = { resumeSchema, parseResume, renderResumeHtml, escapeHtml }
