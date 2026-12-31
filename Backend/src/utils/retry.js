const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504])
const RETRYABLE_MESSAGE = /ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|fetch failed|UNAVAILABLE|overloaded|timeout|aborted/i

class AiUnavailableError extends Error {
    constructor(message = "The AI service is busy right now. Please try again in a minute.", cause) {
        super(message)
        this.name = "AiUnavailableError"
        this.status = 503
        this.cause = cause
    }
}

const isRetryable = (err) => {
    // Broken or incomplete AI output is worth asking for again.
    if (err instanceof SyntaxError || err?.name === "ZodError") return true
    const status = Number(err?.status ?? err?.response?.status)
    if (RETRYABLE_STATUS.has(status)) return true
    return RETRYABLE_MESSAGE.test(`${err?.message || ""} ${err?.cause?.code || ""}`)
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Runs fn, retrying temporary failures (rate limits, 5xx, network, bad output)
 * with a growing delay. Anything else, or running out of tries, becomes an
 * AiUnavailableError so callers can show one friendly message.
 */
async function withRetry(fn, { retries = 2, baseDelayMs = 800, sleep = defaultSleep } = {}) {
    let lastError

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fn()
        } catch (err) {
            lastError = err
            if (!isRetryable(err) || attempt === retries) break
            await sleep(baseDelayMs * 2 ** attempt)
        }
    }

    console.error("AI request failed:", lastError?.message)
    throw new AiUnavailableError(undefined, lastError)
}

module.exports = { withRetry, isRetryable, AiUnavailableError }
