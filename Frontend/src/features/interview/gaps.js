const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 }
// Some reports written by an earlier version stored a field name or severity as a skill.
const NOT_A_SKILL = new Set([ "low", "medium", "high", "skill", "severity" ])

/** A report's real gaps. The stored report is not changed. */
export const realGaps = (gaps = []) => gaps.filter((gap) => !NOT_A_SKILL.has(gap.skill?.trim().toLowerCase()))

export const bySeverity = (gaps) =>
    realGaps(gaps).sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3))
