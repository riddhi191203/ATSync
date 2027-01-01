import { describe, expect, it } from "vitest"
import { diffLines } from "./diff"

describe("diffLines", () => {
    it("keeps shared lines and marks what changed", () => {
        expect(diffLines("Name\nReact\nCSS", "Name\nReact and Node\nCSS")).toEqual([
            { type: "same", text: "Name" },
            { type: "removed", text: "React" },
            { type: "added", text: "React and Node" },
            { type: "same", text: "CSS" },
        ])
    })
})
