import { useState } from "react"
import { features } from "./content"

/** Screens taken from the app itself, filled with made-up data. */
const Showcase = () => {
    const [at, setAt] = useState(0)
    const shown = features[at]

    return (
        <div className="mt-10 grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
            <ul className="border-t border-line">
                {features.map((item, index) => (
                    <li key={item.title} className="border-b border-line">
                        <button type="button" aria-pressed={index === at} onClick={() => setAt(index)} className={`block w-full cursor-pointer px-4 py-4 text-left ${index === at ? "shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-subtle"}`}>
                            <span className="block font-display text-lg font-semibold">{item.title}</span>
                            <span className={`mt-1 block text-sm ${index === at ? "text-fg-soft" : "text-muted"}`}>{item.text}</span>
                        </button>
                    </li>
                ))}
            </ul>
            <figure className="min-w-0">
                <div className="overflow-hidden rounded-xl border border-line-strong bg-card shadow-xl">
                    {[ "light", "dark" ].map((theme) => (
                        <img key={shown.shot + theme} src={`/shots/${shown.shot}-${theme}.jpg`} alt={shown.alt} width={1200} height={750} loading="lazy" className={`page-enter block h-auto w-full only-${theme}`} />
                    ))}
                </div>
                <figcaption className="mt-3 text-xs text-muted">A screen from ATSync, filled with made-up data.</figcaption>
            </figure>
        </div>
    )
}

export default Showcase
