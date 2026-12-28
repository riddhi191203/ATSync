require("dotenv").config()
const app = require("./src/app")
const connectToDB = require("./src/config/database")
const { startTelegramBot, stopTelegramBot } = require("./src/bot/telegram.bot")
const { closeBrowser } = require("./src/services/ai.service")

connectToDB()
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`)
    await startTelegramBot()
})

const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`)
    server.close()
    await Promise.allSettled([stopTelegramBot(signal), closeBrowser()])
    process.exit(0)
}

process.once("SIGTERM", () => shutdown("SIGTERM"))
process.once("SIGINT", () => shutdown("SIGINT"))
