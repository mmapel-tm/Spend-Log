import express from "express"
import { setupTables } from "./db.js"
import visitor from "./middleware/visitor.js"
import categoryRoutes from "./routes/categories.js"
import expenseRoutes from "./routes/expenses.js"
import reportRoutes from "./routes/reports.js"

const app = express()

app.use(express.json())

let ready = null

app.use(async (req, res, next) => {
  try {
    if (!ready) ready = setupTables()
    await ready
    next()
  } catch (err) {
    ready = null
    console.error(err)
    res.status(500).json({ error: "Could not connect to the database" })
  }
})

app.get("/api/health", (req, res) => {
  res.json({ ok: true })
})

app.use("/api", visitor)
app.use("/api/categories", categoryRoutes)
app.use("/api/expenses", expenseRoutes)
app.use("/api/reports", reportRoutes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: "Something went wrong" })
})

export default app
