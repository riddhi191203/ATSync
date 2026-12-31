export const STAGES = [
    { id: "saved", label: "Saved" },
    { id: "applied", label: "Applied" },
    { id: "interview", label: "Interview" },
    { id: "offer", label: "Offer" },
    { id: "rejected", label: "Rejected" },
    { id: "withdrawn", label: "Withdrawn" }
]

export const stageLabel = (id) => STAGES.find((stage) => stage.id === id)?.label ?? id

// Follow-up dates are calendar days, so they are compared and shown as text, never shifted by time zone.
export const dayOf = (value) => (value ? value.slice(0, 10) : "")

export const today = () => {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const formatDay = (value) => new Date(`${dayOf(value)}T00:00:00`).toLocaleDateString()

// Nothing is left to chase once an application has ended.
export const isDue = (application) =>
    Boolean(application.followUpAt) &&
    !["rejected", "withdrawn"].includes(application.stage) &&
    dayOf(application.followUpAt) <= today()
