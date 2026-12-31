const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")
const { withRetry } = require("../utils/retry")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"

// One place for every Gemini call: JSON out, retried on temporary failures.
// `validate` runs inside the retry, so a bad answer is requested again.
const generateJson = (contents, schema, validate) =>
    withRetry(async () => {
        const response = await ai.models.generateContent({
            model: MODEL,
            contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(schema)
            }
        })

        return validate(JSON.parse(response.text))
    })

const ALLOWED_ROADMAP_DAYS = [7, 25, 45, 60]
const ALLOWED_QUESTION_COUNTS = [10, 15, 20]

const normalizeOption = (value, allowedValues, fallback) => {
    const numericValue = Number(value)
    return allowedValues.includes(numericValue)
        ? numericValue
        : fallback
}

const text = z.string().trim().min(1)

const questionSchema = z.object({
    question: text,
    intention: text,
    answer: text
})

// Extra items are trimmed. Too few is an error: we never invent filler.
const list = (item, target) =>
    z.array(item)
        .min(Math.ceil(target / 2))
        .transform((items) => items.slice(0, target))

const parseReport = (raw, { technical, behavioral, days }) =>
    z.object({
        title: text,
        matchScore: z.number().min(0).max(100),
        technicalQuestions: list(questionSchema, technical),
        behavioralQuestions: list(questionSchema, behavioral),
        skillGaps: z.array(z.object({
            skill: text,
            severity: z.enum([ "low", "medium", "high" ])
        })),
        preparationPlan: list(z.object({ focus: text, tasks: z.array(text).min(1) }), days)
            .transform((plan) => plan.map((item, index) => ({ day: index + 1, ...item })))
    }).parse(raw)

const interviewReportSchema = z.object({

    matchScore: z.number().describe(
        "A score between 0 and 100"
    ),

    technicalQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    behavioralQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    skillGaps: z.array(
        z.object({
            skill: z.string(),

            severity: z.enum([
                "low",
                "medium",
                "high"
            ])
        })
    ),

    preparationPlan: z.array(
        z.object({
            day: z.number(),
            focus: z.string(),
            tasks: z.array(z.string())
        })
    ),

    title: z.string()
})

async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription,
    roadmapDays,
    technicalQuestionCount,
    behavioralQuestionCount
}) {

    const targetRoadmapDays = normalizeOption(
        roadmapDays,
        ALLOWED_ROADMAP_DAYS,
        25
    )

    const targetTechnicalQuestions = normalizeOption(
        technicalQuestionCount,
        ALLOWED_QUESTION_COUNTS,
        15
    )

    const targetBehavioralQuestions = normalizeOption(
        behavioralQuestionCount,
        ALLOWED_QUESTION_COUNTS,
        15
    )

    const prompt = `
        Generate an interview report.

        Resume:
        ${resume}

        Self Description:
        ${selfDescription}

        Job Description:
        ${jobDescription}

        Requirements:
        - ${targetTechnicalQuestions} technical questions
        - ${targetBehavioralQuestions} behavioral questions
        - ${targetRoadmapDays} roadmap days
    `

    return generateJson(prompt, interviewReportSchema, (raw) =>
        parseReport(raw, {
            technical: targetTechnicalQuestions,
            behavioral: targetBehavioralQuestions,
            days: targetRoadmapDays
        }))
}

let browserPromise = null

// Starting Chrome is the slow part of a PDF (up to ~30s on a cold server),
// so one browser is started on first use and reused for every later PDF.
const getBrowser = () => {
    if (!browserPromise) {
        browserPromise = puppeteer.launch({
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
        }).then((browser) => {
            browser.on("disconnected", () => { browserPromise = null })
            return browser
        }).catch((error) => {
            browserPromise = null
            throw error
        })
    }

    return browserPromise
}

async function closeBrowser() {
    if (!browserPromise) return
    const browser = await browserPromise.catch(() => null)
    browserPromise = null
    await browser?.close().catch(console.error)
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await getBrowser()
    const page = await browser.newPage()

    try {
        await page.setContent(htmlContent, { waitUntil: "load", timeout: 15000 })

        return await page.pdf({
            format: "A4",
            printBackground: true,
            margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" }
        })
    } finally {
        await page.close().catch(console.error)
    }
}

async function generateResumePdf({
    resume,
    selfDescription,
    jobDescription
}) {

    const resumePdfSchema = z.object({
        html: z.string()
    })

    const prompt = `
        Generate a professional ATS-friendly resume.

        Resume:
        ${resume}

        Self Description:
        ${selfDescription}

        Job Description:
        ${jobDescription}

        Return JSON with:
        {
          "html": "resume html"
        }
    `

    const jsonContent = await generateJson(prompt, resumePdfSchema, (raw) =>
        z.object({ html: text }).parse(raw))

    const pdfBuffer =
        await generatePdfFromHtml(
            jsonContent.html
        )

    return pdfBuffer
}

module.exports = {
    generateInterviewReport,
    generateResumePdf,
    closeBrowser,
    normalizeOption,
    parseReport
}