import { describe, expect, it } from "vitest"
import { missingFrom } from "./missing"

describe("what a project is missing", () => {
    it("lists everything for a bare repository", () => {
        expect(missingFrom({ description: "", summary: "", topics: [], homepage: "" })).toEqual([ "a description", "a language or topics", "a live link" ])
    })

    it("counts the user's own summary as a description", () => {
        expect(missingFrom({ summary: "Mine", language: "Go", homepage: "https://example.com" })).toEqual([])
    })
})
