/** Tiny in-memory "N actions per window" counter, keyed by user or chat id. */
function createHourlyLimiter(limit, windowMs = 60 * 60 * 1000, now = Date.now) {
    const hits = new Map()

    return function allow(key) {
        const cutoff = now() - windowMs
        const recent = (hits.get(key) || []).filter((time) => time > cutoff)

        if (recent.length >= limit) {
            hits.set(key, recent)
            return false
        }

        recent.push(now())
        hits.set(key, recent)
        return true
    }
}

module.exports = { createHourlyLimiter }
