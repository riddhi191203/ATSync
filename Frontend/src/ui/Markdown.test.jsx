import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import Markdown from "./Markdown"

afterEach(cleanup)

describe("an AI answer", () => {
    it("keeps headings, lists and code", () => {
        const { container } = render(<Markdown>{"## Plan\n- **Docker** first\n- then `AWS`\n\n```\nnpm test\n```"}</Markdown>)
        expect(container.querySelector("h3").textContent).toBe("Plan")
        expect(container.querySelectorAll("li")).toHaveLength(2)
        expect(container.querySelector("pre").textContent).toBe("npm test")
    })

    it("never turns its text into markup or links", () => {
        const { container } = render(<Markdown>{"<img src=x onerror=alert(1)> [x](javascript:alert(1))"}</Markdown>)
        expect(container.querySelector("img, a, script")).toBeNull()
        expect(container.textContent).toContain("<img")
    })
})
