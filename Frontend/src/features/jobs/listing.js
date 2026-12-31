const day = (value) => new Date(value).toLocaleDateString()

/** "INR 1,000,000 – 1,500,000 (annual)", or "" when the listing names no salary. */
export const salaryOf = ({ minSalary, maxSalary, currency, salaryPeriod }) => {
    const amounts = [ ...new Set([ minSalary, maxSalary ].filter(Boolean)) ].map((n) => n.toLocaleString("en-US"))
    if (!amounts.length) return ""
    return [ currency, amounts.join(" – "), salaryPeriod && `(${salaryPeriod})` ].filter(Boolean).join(" ")
}

/** What the tracker keeps: not the description, and enough to say where it came from and when. */
export const toApplication = (job) => ({
    company: job.company || "Not named",
    jobTitle: job.title,
    jobUrl: job.url,
    notes: [
        "From Himalayas.",
        job.postedAt && `Posted ${day(job.postedAt)}.`,
        job.expiresAt && `Listing closes ${day(job.expiresAt)}.`
    ].filter(Boolean).join(" ")
})
