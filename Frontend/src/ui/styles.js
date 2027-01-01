// Shared class names, so every page's cards, inputs and buttons match.
export const panel = "rounded-xl border border-line bg-card p-5 sm:p-6"
// `control` is a field that keeps its natural width; `field` fills its column.
export const control = "rounded-lg border border-line-strong bg-page px-3.5 py-2.5 text-sm text-fg outline-none focus:border-primary"
export const field = `w-full ${control}`
export const primary = "cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60"
export const secondary = "cursor-pointer rounded-lg border border-line-strong px-4 py-2.5 text-center text-sm font-semibold text-fg-soft hover:border-primary hover:text-fg disabled:cursor-wait disabled:opacity-60"
// Text buttons and links, tall enough to press.
export const textLink = "inline-flex min-h-6 cursor-pointer items-center text-sm font-semibold text-link hover:underline disabled:opacity-60"
export const textButton = "inline-flex min-h-6 cursor-pointer items-center text-sm text-muted hover:text-fg"
