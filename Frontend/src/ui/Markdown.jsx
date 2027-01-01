// Headings, lists, code, bold and italics. Everything is rendered as React text,
// so nothing in an AI answer can become markup, a script or a link.
const inline = (text) =>
    text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*)/g).map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i} className="rounded bg-subtle px-1 py-0.5 text-[0.9em]">{part.slice(1, -1)}</code>
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
        return part
    })

const BULLET = /^\s*[-*•]\s+/
const NUMBER = /^\s*\d+[.)]\s+/
const HEADING = /^#{1,6}\s+/
const FENCE = /^\s*```/

const blocks = (source) => {
    const lines = source.replace(/\r\n/g, "\n").split("\n")
    const out = []
    let i = 0
    const take = (test) => {
        const taken = []
        while (i < lines.length && test(lines[i])) taken.push(lines[i++])
        return taken
    }

    while (i < lines.length) {
        const line = lines[i]
        const key = out.length
        if (FENCE.test(line)) {
            i++
            const code = take((l) => !FENCE.test(l))
            i++
            out.push(<pre key={key} className="overflow-x-auto rounded-lg bg-subtle p-3 text-xs"><code>{code.join("\n")}</code></pre>)
        } else if (!line.trim()) {
            i++
        } else if (HEADING.test(line)) {
            i++
            out.push(<h3 key={key} className="font-semibold">{inline(line.replace(HEADING, ""))}</h3>)
        } else if (BULLET.test(line) || NUMBER.test(line)) {
            const marker = BULLET.test(line) ? BULLET : NUMBER
            const List = marker === BULLET ? "ul" : "ol"
            const items = take((l) => marker.test(l))
            out.push(
                <List key={key} className={`space-y-1 pl-5 ${marker === BULLET ? "list-disc" : "list-decimal"}`}>
                    {items.map((item, n) => <li key={n}>{inline(item.replace(marker, ""))}</li>)}
                </List>
            )
        } else {
            const text = take((l) => l.trim() && !FENCE.test(l) && !HEADING.test(l) && !BULLET.test(l) && !NUMBER.test(l))
            out.push(<p key={key} className="whitespace-pre-wrap">{inline(text.join("\n"))}</p>)
        }
    }
    return out
}

const Markdown = ({ children }) => <div className="space-y-3 break-words text-sm leading-relaxed">{blocks(children ?? "")}</div>

export default Markdown
