const pdfParse = require("pdf-parse")

// Generous for real resumes and job adverts, small enough to keep AI cost bounded.
const LIMITS = { jobDescription: 10000, selfDescription: 5000, resumeText: 30000, resumeBytes: 5 * 1024 * 1024 }

/** A problem with what the user sent. The message is safe to show them. */
class InputError extends Error {}

const isPdf = (buffer) => buffer?.subarray(0, 5).toString("utf8") === "%PDF-"

const checkLength = (value, field, label) => {
    if (value.length > LIMITS[field]) {
        throw new InputError(`${label} is too long. The limit is ${LIMITS[field].toLocaleString("en-US")} characters.`)
    }
}

async function readResumeText(buffer) {
    let text
    try {
        const parsed = await new pdfParse.PDFParse(Uint8Array.from(buffer)).getText()
        text = parsed.text || ""
    } catch {
        throw new InputError("We could not read this PDF. Please upload a text-based (not scanned) PDF resume.")
    }

    // The parser adds "-- 1 of 2 --" page markers, even to scans with no text at all.
    if (text.replace(/--\s*\d+ of \d+\s*--/g, "").trim().length < 20) {
        throw new InputError("This PDF has no readable text. It may be a scan; please upload a text-based PDF.")
    }

    checkLength(text, "resumeText", "The text in this resume")
    return text
}

module.exports = { LIMITS, InputError, isPdf, checkLength, readResumeText }
