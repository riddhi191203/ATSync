export const TOAST_EVENT = "atsync:toast"

/** Says that something worked. Failures stay on the page, next to what failed. */
export const toast = (message) => window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }))
