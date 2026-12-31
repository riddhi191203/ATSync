// The real API for browser tests: a throwaway in-memory database and a fake Gemini.
// It deliberately does not load .env, so it can never reach real data or services.
const { MongoMemoryServer } = require("mongodb-memory-server-core")

const questions = (n, kind) => Array.from({ length: n }, (_, i) => ({
    question: `${kind} question ${i + 1}`, intention: "Checks experience.", answer: "A concrete example."
}))

function fakeAnswer(prompt) {
    if (prompt.includes("Assess this interview answer")) {
        return {
            criteria: [ "relevance", "evidence", "structure", "depth" ].map((id) => ({
                id, points: 3, reason: `Rated ${id}.`, quote: id === "evidence" ? "cut the load time" : ""
            })),
            strengths: [ "Gives a result" ], improvements: [ "Say how you measured it" ]
        }
    }

    if (prompt.includes("Write practice interview questions")) {
        return { questions: [ 1, 2, 3, 4, 5 ].map((n) => ({ question: `Practice question ${n}`, intention: "Checks experience.", kind: "technical" })) }
    }

    if (prompt.includes("Suggest improvements to this resume")) {
        const current = "React and Node.js developer."
        return {
            suggestions: [
                { section: "Summary", current, suggested: "Developer building React and Node.js applications for [which users].", reason: "Says what you build." },
                // Claims a skill the resume never shows, so it must be thrown away.
                { section: "Summary", current: "Alex Example React", suggested: "Developer skilled in React and Docker.", reason: "Adds Docker." }
            ]
        }
    }

    if (prompt.includes("You are a career assistant")) {
        // Names the company only if the user's own application reached the prompt.
        const company = prompt.match(/\[A1\] .+? at (.+?); stage/)?.[1]
        return {
            answer: company ? `Follow up with ${company} this week.` : "You have no applications yet.",
            actions: [ "Write the follow-up email" ],
            // R9 was never given, so it must not become a link.
            sources: company ? [ "A1", "R9" ] : []
        }
    }

    const uploaded = prompt.includes("Alex Example")

    if (prompt.includes("Rewrite the candidate")) {
        return {
            name: uploaded ? "Alex Example" : "", headline: "Developer", contact: [], summary: "Builds web apps.",
            skills: [], experience: [], projects: [], education: [], additional: []
        }
    }

    return {
        // The title shows whether the text of the uploaded PDF reached the AI.
        title: uploaded ? "React Developer" : "Resume was not read",
        requirements: [
            { name: "React", importance: "required", jobQuote: "React developer", evidence: uploaded ? "React and Node.js developer" : "" },
            { name: "Docker", importance: "required", jobQuote: "knows Docker", evidence: "" },
            { name: "AWS", importance: "preferred", jobQuote: "AWS is a bonus", evidence: "five years of AWS" }
        ],
        technicalQuestions: questions(15, "Technical"),
        behavioralQuestions: questions(15, "Behavioral"),
        preparationPlan: Array.from({ length: 25 }, (_, i) => ({ day: i + 1, focus: `Focus ${i + 1}`, tasks: [ "Practise" ] }))
    }
}

const genai = require.resolve("@google/genai")
require.cache[genai] = {
    id: genai,
    filename: genai,
    loaded: true,
    exports: {
        GoogleGenAI: class {
            models = { generateContent: async ({ contents }) => ({ text: JSON.stringify(fakeAnswer(contents)) }) }
        }
    }
}

const realFetch = global.fetch
global.fetch = async (url, options) => {
    if (String(url).startsWith("https://himalayas.app/")) {
        const posted = Math.floor(Date.now() / 1000) - 3600
        const second = String(url).includes("page=2")
        const job = (slug, title, extra) => ({
            guid: `https://himalayas.app/jobs/${slug}`, applicationLink: `https://himalayas.app/jobs/${slug}?utm_source=api`,
            title, companyName: "Initech", excerpt: "Build web apps.", locationRestrictions: [ "India" ],
            employmentType: "Full Time", seniority: [ "Senior" ], pubDate: posted, expiryDate: posted + 30 * 86400, ...extra
        })
        return Response.json({
            totalCount: 21,
            jobs: second
                ? [ job("data", "Data Engineer") ]
                : [ job("react", "React Developer (Remote)", { minSalary: 1000000, maxSalary: 1500000, currency: "INR", salaryPeriod: "annual" }) ]
        })
    }
    if (!String(url).startsWith("https://api.github.com/")) return realFetch(url, options)
    if (!String(url).includes("/users/sample-dev/")) return new Response("{}", { status: 404 })
    const repo = (id, name, extra) => ({ id, name, html_url: `https://github.com/sample-dev/${name}`, stargazers_count: id, pushed_at: "2026-12-01T00:00:00Z", ...extra })
    return Response.json([
        repo(1, "booking-site", { description: "Books meeting rooms.", language: "JavaScript", homepage: "https://example.com" }),
        repo(2, "notes", { homepage: "javascript:alert(1)" })
    ])
}

async function main() {
    const database = await MongoMemoryServer.create()

    Object.assign(process.env, {
        MONGO_URI: database.getUri(),
        JWT_SECRET: "e2e-only-secret",
        CLIENT_URL: "http://localhost:4173"
    })
    for (const name of [ "TELEGRAM_BOT_TOKEN", "BREVO_API_KEY", "GOOGLE_GENAI_API_KEY" ]) delete process.env[name]

    const mongoose = require("mongoose")
    const app = require("../../src/app")
    const { closeBrowser } = require("../../src/services/ai.service")

    await mongoose.connect(process.env.MONGO_URI)
    app.listen(5055, () => console.log("E2E API on 5055"))

    const stop = async () => {
        await Promise.allSettled([ closeBrowser(), mongoose.disconnect(), database.stop() ])
        process.exit(0)
    }
    process.once("SIGTERM", stop)
    process.once("SIGINT", stop)
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})
