process.env.TELEGRAM_BOT_TOKEN = "123456:TEST-TOKEN"
process.env.JWT_SECRET = "test-secret"

jest.mock("../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumePdf: jest.fn(), closeBrowser: jest.fn() }))
jest.mock("../src/models/user.model", () => ({ findOne: jest.fn(), create: jest.fn() }))
jest.mock("../src/models/interviewReport.model", () => ({ create: jest.fn(), findOne: jest.fn() }))

const crypto = require("crypto")
const request = require("supertest")
const app = require("../src/app")
const { webhookPath, bot } = require("../src/bot/telegram.bot")

// Telegram would normally be asked who the bot is; give it the answer so tests make no network calls.
bot.botInfo = { id: 1, is_bot: true, first_name: "Test", username: "test_bot" }

const secret = crypto.createHash("sha256").update(process.env.TELEGRAM_BOT_TOKEN).digest("hex").slice(0, 32)

describe("Telegram webhook", () => {
    it("is mounted at /telegram/webhook", () => {
        expect(webhookPath).toBe("/telegram/webhook")
    })

    it("ignores calls that do not carry Telegram's secret header", async () => {
        const handle = jest.spyOn(bot, "handleUpdate")
        const res = await request(app).post(webhookPath).send({ update_id: 1 })
        expect(res.status).toBe(404)
        expect(handle).not.toHaveBeenCalled()
    })

    it("ignores a wrong secret", async () => {
        const handle = jest.spyOn(bot, "handleUpdate")
        const res = await request(app).post(webhookPath).set("X-Telegram-Bot-Api-Secret-Token", "wrong").send({ update_id: 1 })
        expect(res.status).toBe(404)
        expect(handle).not.toHaveBeenCalled()
    })

    it("accepts an update that carries the right secret", async () => {
        const res = await request(app)
            .post(webhookPath)
            .set("X-Telegram-Bot-Api-Secret-Token", secret)
            .send({ update_id: 2, edited_channel_post: { message_id: 1, date: 1, chat: { id: 1, type: "channel" } } })
        expect(res.status).toBe(200)
    })
})
