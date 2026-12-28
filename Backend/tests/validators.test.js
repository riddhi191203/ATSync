const { isValidEmail, isValidName, normalizeEmail, passwordProblems, passwordMessage } = require("../src/utils/validators")

describe("isValidEmail", () => {
    it.each(["jane@example.com", "jane.doe+jobs@mail.example.co.in", "A@B.io"])("accepts %s", (email) => {
        expect(isValidEmail(email)).toBe(true)
    })

    it.each(["", "jane", "jane@", "@example.com", "jane@example", "jane@@example.com", "jane doe@example.com", "jane@exa mple.com", "jane@example.c", { $ne: null }, null])(
        "rejects %p",
        (email) => {
            expect(isValidEmail(email)).toBe(false)
        }
    )
})

describe("normalizeEmail", () => {
    it("trims and lowercases", () => {
        expect(normalizeEmail("  Jane@Example.COM ")).toBe("jane@example.com")
    })

    it("returns empty text for non-text", () => {
        expect(normalizeEmail({ $ne: 1 })).toBe("")
    })
})

describe("passwords", () => {
    it("accepts a strong password", () => {
        expect(passwordProblems("Str0ng!pass")).toEqual([])
    })

    it.each([
        ["Sh0rt!", "at least 8"],
        ["alllowercase1!", "an uppercase"],
        ["ALLUPPERCASE1!", "a lowercase"],
        ["NoNumbers!!", "a number"],
        ["NoSymbols123", "a symbol"]
    ])("explains what %s is missing", (password, expected) => {
        expect(passwordMessage(password)).toContain(expected)
    })

    it("rejects very long passwords", () => {
        expect(passwordProblems("Aa1!" + "x".repeat(70))).toContain("at most 64 characters")
    })
})

describe("isValidName", () => {
    it.each(["Riddhi Jain", "Jo", "Anne-Marie O'Neil", "Ünal Çelik"])("accepts %s", (name) => {
        expect(isValidName(name)).toBe(true)
    })

    it.each(["J", "<script>alert(1)</script>", "x".repeat(41), "", 5])("rejects %p", (name) => {
        expect(isValidName(name)).toBe(false)
    })
})
