import { Router } from "express"
import pool from "../db.js"
import { checkAmount, checkDate, toId } from "../validate.js"

const router = Router()

async function readExpense(req) {
  const amountProblem = checkAmount(req.body.amount)
  if (amountProblem) return { error: amountProblem }

  const dateProblem = checkDate(req.body.expense_date)
  if (dateProblem) return { error: dateProblem }

  const categoryId = toId(req.body.category_id)
  if (!categoryId) return { error: "Please choose a category" }

  const description = String(req.body.description || "").trim()
  if (description.length > 100) return { error: "Description must be 100 characters or less" }

  const category = await pool.query(
    "select id from categories where id = $1 and visitor_id = $2",
    [categoryId, req.visitorId]
  )
  if (category.rowCount === 0) return { error: "Category not found" }

  return {
    amount: String(req.body.amount).trim(),
    categoryId,
    description,
    date: req.body.expense_date
  }
}

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `select e.id, e.amount::float as amount, e.description,
              to_char(e.expense_date, 'YYYY-MM-DD') as expense_date,
              e.category_id, c.name as category_name
       from expenses e
       join categories c on c.id = e.category_id
       where e.visitor_id = $1
       order by e.expense_date desc, e.id desc`,
      [req.visitorId]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

router.post("/", async (req, res, next) => {
  try {
    const data = await readExpense(req)
    if (data.error) return res.status(400).json({ error: data.error })

    const result = await pool.query(
      `insert into expenses (visitor_id, category_id, amount, description, expense_date)
       values ($1, $2, $3, $4, $5) returning id`,
      [req.visitorId, data.categoryId, data.amount, data.description, data.date]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

router.put("/:id", async (req, res, next) => {
  const id = toId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid expense" })

  try {
    const data = await readExpense(req)
    if (data.error) return res.status(400).json({ error: data.error })

    const result = await pool.query(
      `update expenses
       set category_id = $1, amount = $2, description = $3, expense_date = $4
       where id = $5 and visitor_id = $6`,
      [data.categoryId, data.amount, data.description, data.date, id, req.visitorId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Expense not found" })
    }

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

router.delete("/:id", async (req, res, next) => {
  const id = toId(req.params.id)
  if (!id) return res.status(400).json({ error: "Invalid expense" })

  try {
    const result = await pool.query(
      "delete from expenses where id = $1 and visitor_id = $2",
      [id, req.visitorId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Expense not found" })
    }

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export default router
