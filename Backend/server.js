require("dotenv").config()
const app = require("./src/app")
const connectToDB = require("./src/config/database")
const { startTelegramBot, stopTelegramBot } = require("./src/bot/telegram.bot")
const { closeBrowser } = require("./src/services/ai.service")

const PORT = process.env.PORT || 3000;
let server

// Serving requests without a database only produces errors, so stop and let the host restart us.
connectToDB()
    .then(() => {
        server = app.listen(PORT, async () => {
            console.log(`Server is running on port ${PORT}`)
            await startTelegramBot()
        })
    })
    .catch((err) => {
        console.error("Could not connect to the database:", err.message)
        process.exit(1)
    })

const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`)
    server?.close()
    await Promise.allSettled([stopTelegramBot(signal), closeBrowser()])
    process.exit(0)
}

process.once("SIGTERM", () => shutdown("SIGTERM"))
process.once("SIGINT", () => shutdown("SIGINT"))
