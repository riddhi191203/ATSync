/** Which lines were added or removed between two texts, keeping the lines they share in order. */
export const diffLines = (before = "", after = "") => {
    const a = before.split("\n")
    const b = after.split("\n")
    // length[i][j]: how many lines a from i and b from j still have in common.
    const length = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
    for (let i = a.length - 1; i >= 0; i--)
        for (let j = b.length - 1; j >= 0; j--)
            length[i][j] = a[i] === b[j] ? length[i + 1][j + 1] + 1 : Math.max(length[i + 1][j], length[i][j + 1])

    const lines = []
    let i = 0
    let j = 0
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) {
            lines.push({ type: "same", text: a[i] })
            i++
            j++
        } else if (j < b.length && (i === a.length || length[i][j + 1] > length[i + 1][j])) {
            lines.push({ type: "added", text: b[j++] })
        } else {
            lines.push({ type: "removed", text: a[i++] })
        }
    }
    return lines
}
