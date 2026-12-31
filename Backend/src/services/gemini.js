const { GoogleGenAI } = require("@google/genai")
const { zodToJsonSchema } = require("zod-to-json-schema")
const { withRetry } = require("../utils/retry")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
    httpOptions: { timeout: 60000 }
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
                responseSchema: zodToJsonSchema(schema, { $refStrategy: "none" })
            }
        })

        return validate(JSON.parse(response.text))
    })

module.exports = { generateJson }
