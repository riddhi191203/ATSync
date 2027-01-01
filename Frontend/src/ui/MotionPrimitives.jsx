import { motion as Motion } from "framer-motion"
import { EASE_ARCHITECT } from "./motion"

// Content is ALWAYS visible (never trapped at opacity: 0 on jump-scroll, print, or slow viewports).
export const ProofReveal = ({
    children,
    delay = 0,
    y = 14,
    className = "",
}) => (
    <Motion.div
        initial={{ opacity: 0.99, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.48, delay, ease: EASE_ARCHITECT }}
        className={className}
    >
        {children}
    </Motion.div>
)

export const EditorialRule = ({ className = "" }) => (
    <Motion.div
        aria-hidden="true"
        initial={{ scaleX: 0.15 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: EASE_ARCHITECT }}
        style={{ transformOrigin: "left center" }}
        className={`h-px w-full bg-line ${className}`}
    />
)

export const DossierEnter = ({ children, className = "", delay = 0 }) => (
    <Motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay, ease: EASE_ARCHITECT }}
        className={className}
    >
        {children}
    </Motion.div>
)
