// Remote job listings from Himalayas' public API (https://himalayas.app/docs/remote-jobs-api).
// The host is fixed; only checked search values are added to it.
const SEARCH_URL = "https://himalayas.app/jobs/api/search"
const COUNTRIES = [ "IN", "US", "GB", "CA", "AU", "DE", "SG", "AE" ]
const PAGE_SIZE = 20
const CACHE_MS = 60 * 60 * 1000
const MAX_CACHED = 200

// Their limit without a key is unstated, so the same search is asked for once an hour.
const cache = new Map()

/** A problem worth telling the user about, with the status to answer with. */
class JobsError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

const clip = (value, max) => String(value ?? "").trim().slice(0, max)
const list = (value) => (Array.isArray(value) ? value.slice(0, 20).map((v) => clip(v, 80)) : [])
const isoDate = (seconds) => (Number.isFinite(seconds) && seconds > 0 ? new Date(seconds * 1000).toISOString() : null)
const amount = (value) => (Number.isFinite(value) && value > 0 ? value : null)

// Their terms: the apply link is used unchanged. Anything that is not theirs is dropped.
const theirLink = (value) => (typeof value === "string" && /^https:\/\/himalayas\.app\/\S+$/.test(value) && value.length <= 2000 ? value : "")

const toJob = (job) => ({
    id: clip(job.guid, 500),
    title: clip(job.title, 150),
    company: clip(job.companyName, 100),
    url: theirLink(job.applicationLink),
    excerpt: clip(job.excerpt, 400),
    locations: list(job.locationRestrictions),
    employmentType: clip(job.employmentType, 40),
    seniority: list(job.seniority),
    minSalary: amount(job.minSalary),
    maxSalary: amount(job.maxSalary),
    currency: clip(job.currency, 3),
    salaryPeriod: clip(job.salaryPeriod, 20),
    postedAt: isoDate(job.pubDate),
    expiresAt: isoDate(job.expiryDate)
})

async function ask(params) {
    let response
    try {
        response = await fetch(`${SEARCH_URL}?${params}`, {
            headers: { Accept: "application/json", "User-Agent": "atsync-jobs" },
            signal: AbortSignal.timeout(10000)
        })
    } catch {
        throw new JobsError(503, "Himalayas could not be reached. Please try again.")
    }

    if (response.status === 429) throw new JobsError(503, "Himalayas is limiting requests right now. Please try again in a few minutes.")

    const body = response.ok ? await response.json().catch(() => null) : null
    if (!Array.isArray(body?.jobs)) {
        console.error("Himalayas request failed:", response.status)
        throw new JobsError(503, "Himalayas did not answer properly. Please try again.")
    }

    return { jobs: body.jobs.map(toJob).filter((job) => job.id && job.title && job.url), total: Number(body.totalCount) || 0 }
}

/** One page of listings open to the country, newest first, without expired ones. */
async function searchJobs({ query = "", country = "IN", worldwide = false, page = 1 }) {
    const params = new URLSearchParams({ country, sort: "recent", page: String(page) })
    if (query) params.set("q", query)
    if (!worldwide) params.set("exclude_worldwide", "true")
    const key = params.toString()

    let entry = cache.get(key)
    if (!entry || Date.now() - entry.at >= CACHE_MS) {
        entry = { at: Date.now(), ...(await ask(key)) }
        cache.delete(key)
        cache.set(key, entry)
        if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value)
    }

    const now = new Date().toISOString()
    return {
        jobs: entry.jobs.filter((job) => !job.expiresAt || job.expiresAt > now),
        total: entry.total,
        page,
        hasMore: page * PAGE_SIZE < entry.total,
        fetchedAt: new Date(entry.at).toISOString()
    }
}

module.exports = { searchJobs, JobsError, COUNTRIES, clearJobCache: () => cache.clear() }
