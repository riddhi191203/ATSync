import Coverage from "../../ui/Coverage"

// Invented, to show how a job description is checked against a resume.
const requirements = [ { met: true }, { met: true }, { met: false } ]
const sheet = "rounded-xl border border-line bg-card p-5 text-sm leading-7"
const Mark = ({ delay, children }) => <span className="marked mark-draw" style={{ animationDelay: delay }}>{children}</span>

/** A job post beside a resume, with what matches highlighted. */
const ReportPreview = ({ stacked = false }) => (
    <figure aria-label="Sample comparison with made-up text" className="text-left text-fg">
        <div className={`grid items-start gap-3 ${stacked ? "" : "sm:grid-cols-2"}`}>
            <div className={sheet}>
                <p className="font-semibold">The job asks for</p>
                <ul className="mt-2 space-y-1">
                    <li><Mark delay="0.3s">React</Mark> interfaces</li>
                    <li><Mark delay="0.9s">REST APIs</Mark> in Node.js</li>
                    <li><span className="underline decoration-danger decoration-wavy decoration-2 underline-offset-4">Docker</span> <span className="text-danger">(missing)</span></li>
                </ul>
            </div>
            <div className={`${sheet} ${stacked ? "" : "sm:mt-8"}`}>
                <p className="font-semibold">Your resume says</p>
                <p className="mt-2 text-fg-soft">
                    Built the booking app <Mark delay="0.6s">in React</Mark> for a local studio.
                    Wrote <Mark delay="1.2s">the REST API in Node.js</Mark> behind it.
                </p>
            </div>
        </div>
        <figcaption className="mt-4">
            <span className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">2 of 3 requirements shown</span>
                <span className="text-xs text-muted">Made-up example</span>
            </span>
            <Coverage requirements={requirements} className="h-4" />
        </figcaption>
    </figure>
)

export default ReportPreview
