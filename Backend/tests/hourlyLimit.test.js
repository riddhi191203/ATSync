const { createHourlyLimiter } = require("../src/utils/hourlyLimit")

describe("createHourlyLimiter", () => {
    it("allows up to the limit and then blocks", () => {
        const allow = createHourlyLimiter(2)
        expect([allow("a"), allow("a"), allow("a")]).toEqual([true, true, false])
    })

    it("counts each user separately", () => {
        const allow = createHourlyLimiter(1)
        expect(allow("a")).toBe(true)
        expect(allow("b")).toBe(true)
        expect(allow("a")).toBe(false)
    })

    it("lets a user back in once the hour has passed", () => {
        let time = 0
        const allow = createHourlyLimiter(1, 1000, () => time)
        expect(allow("a")).toBe(true)
        expect(allow("a")).toBe(false)
        time = 1001
        expect(allow("a")).toBe(true)
    })
})
