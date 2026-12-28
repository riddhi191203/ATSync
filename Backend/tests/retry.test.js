const { withRetry, isRetryable, AiUnavailableError } = require("../src/utils/retry")

const noSleep = () => Promise.resolve()
const apiError = (status) => Object.assign(new Error(`status ${status}`), { status })

describe("withRetry", () => {
    it("returns the result when the first call works", async () => {
        const fn = jest.fn().mockResolvedValue("ok")
        await expect(withRetry(fn, { sleep: noSleep })).resolves.toBe("ok")
        expect(fn).toHaveBeenCalledTimes(1)
    })

    it("retries a temporary 503 and then succeeds", async () => {
        const fn = jest.fn().mockRejectedValueOnce(apiError(503)).mockResolvedValue("ok")
        await expect(withRetry(fn, { sleep: noSleep })).resolves.toBe("ok")
        expect(fn).toHaveBeenCalledTimes(2)
    })

    it("gives up after the retries and throws AiUnavailableError", async () => {
        const fn = jest.fn().mockRejectedValue(apiError(429))
        jest.spyOn(console, "error").mockImplementation(() => {})
        await expect(withRetry(fn, { retries: 2, sleep: noSleep })).rejects.toBeInstanceOf(AiUnavailableError)
        expect(fn).toHaveBeenCalledTimes(3)
    })

    it("does not retry an error that will never succeed (400)", async () => {
        const fn = jest.fn().mockRejectedValue(apiError(400))
        jest.spyOn(console, "error").mockImplementation(() => {})
        await expect(withRetry(fn, { sleep: noSleep })).rejects.toBeInstanceOf(AiUnavailableError)
        expect(fn).toHaveBeenCalledTimes(1)
    })

    it("retries when the AI returns broken JSON", async () => {
        const fn = jest.fn().mockImplementationOnce(async () => JSON.parse("{oops")).mockResolvedValue({ ok: true })
        await expect(withRetry(fn, { sleep: noSleep })).resolves.toEqual({ ok: true })
        expect(fn).toHaveBeenCalledTimes(2)
    })

    it("waits longer after each failed attempt", async () => {
        const sleep = jest.fn().mockResolvedValue()
        const fn = jest.fn().mockRejectedValueOnce(apiError(500)).mockRejectedValueOnce(apiError(500)).mockResolvedValue("ok")
        await withRetry(fn, { baseDelayMs: 100, sleep })
        expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([100, 200])
    })
})

describe("isRetryable", () => {
    it("treats network errors as temporary", () => {
        expect(isRetryable(new Error("fetch failed"))).toBe(true)
    })

    it("treats auth errors as permanent", () => {
        expect(isRetryable(apiError(403))).toBe(false)
    })
})
