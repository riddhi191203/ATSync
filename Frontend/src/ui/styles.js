// Unified Monograph / Editorial Proof Sheet surface, control & typography primitives.
export const panel = "rounded-lg border border-line bg-card p-5 sm:p-6"
export const sheet = "rounded-lg border border-line bg-paper-sheet sheet-shadow"
export const hairlineRow = "border-b border-line last:border-b-0"

// Crisp, tight editorial controls
export const control =
    "rounded-md border border-line-strong bg-card px-3 py-2 text-sm text-fg placeholder:text-muted/80 outline-none transition-colors hover:border-fg-soft/50 focus:border-primary focus:ring-1 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-55"
export const field = `w-full ${control}`

// Studio buttons — tactile, restrained, high-contrast
export const primary =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover active:translate-y-px disabled:cursor-wait disabled:opacity-55"
export const secondary =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-line-strong bg-card px-4 py-2 text-center text-sm font-medium text-fg-soft transition-colors hover:border-fg-soft hover:bg-subtle/60 hover:text-fg active:translate-y-px disabled:cursor-wait disabled:opacity-55"
export const ghost =
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-fg-soft transition-colors hover:bg-subtle hover:text-fg disabled:cursor-not-allowed disabled:opacity-50"

// Text actions, sized comfortably for touch and keyboard
export const textLink =
    "inline-flex min-h-6 cursor-pointer items-center gap-1 text-sm font-medium text-link underline-offset-4 hover:underline disabled:opacity-55"
export const textButton =
    "inline-flex min-h-6 cursor-pointer items-center gap-1 text-sm text-muted transition-colors hover:text-fg"

// Editorial metadata eyebrow & keyboard hint
export const eyebrow =
    "font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted"
export const kbd =
    "inline-flex items-center rounded-[3px] border border-line-strong bg-subtle/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted"
