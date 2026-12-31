// Public repositories only, from GitHub's REST API. The host is fixed and the
// username is checked first, so a request can go nowhere else.
const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i
const PER_PAGE = 100

/** A problem worth telling the user about, with the status to answer with. */
class GithubError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

const webAddress = (value) => (typeof value === "string" && /^https?:\/\/\S+$/i.test(value) ? value : "")
const clip = (value, max) => String(value ?? "").slice(0, max)

const toProject = (repo) => ({
    repoId: repo.id,
    name: clip(repo.name, 100),
    description: clip(repo.description, 500),
    url: webAddress(repo.html_url),
    // The owner types this, and it is shown as a link: web addresses only.
    homepage: webAddress(repo.homepage),
    language: clip(repo.language, 50),
    topics: (repo.topics ?? []).slice(0, 20).map((t) => clip(t, 50)),
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    isFork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    pushedAt: repo.pushed_at ?? null
})

/** The 100 most recently pushed public repositories the user owns. */
async function fetchRepos(username) {
    if (!USERNAME.test(username)) throw new GithubError(400, "That is not a GitHub username.")

    const headers = { Accept: "application/vnd.github+json", "User-Agent": "atsync-portfolio" }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

    let response
    try {
        response = await fetch(
            `https://api.github.com/users/${username}/repos?type=owner&sort=pushed&per_page=${PER_PAGE}`,
            { headers, signal: AbortSignal.timeout(10000) }
        )
    } catch {
        throw new GithubError(503, "GitHub could not be reached. Please try again.")
    }

    if (response.status === 404) throw new GithubError(404, "GitHub has no user with that name.")
    if (response.status === 403 || response.status === 429) {
        throw new GithubError(503, "GitHub is limiting requests right now. Please try again in an hour.")
    }
    if (!response.ok) {
        console.error("GitHub request failed:", response.status)
        throw new GithubError(503, "GitHub did not answer properly. Please try again.")
    }

    return (await response.json()).map(toProject)
}

module.exports = { fetchRepos, GithubError, USERNAME }
