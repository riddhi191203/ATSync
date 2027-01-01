const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 }

export const bySeverity = (gaps = []) =>
    [ ...gaps ].sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3))
