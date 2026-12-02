import { Router } from "express"
import pool from "../db.js"
import { checkDate, toId } from "../validate.js"

const router = Router()

router.get("/", async (req, res, next) => {
  const start = req.query.start || ""
  const end = req.query.end || ""
  const categoryId = req.query.category_id || ""

  if (start && checkDate(start)) return res.status(400).json({ error: "Start date is invalid" })
  if (end && checkDate(end)) return res.status(400).json({ error: "End date is invalid" })

  if (start && end && end < start) {
    return res.status(400).json({ error: "End date cannot be earlier than start date" })
  }

  if (categoryId && !toId(categoryId)) {
    return res.status(400).json({ error: "Invalid category" })
  }

  const conditions = ["e.visitor_id = $1"]
  const values = [req.visitorId]

  if (start) {
    values.push(start)
    conditions.push("e.expense_date >= $" + values.length)
  }

  if (end) {
    values.push(end)
    conditions.push("e.expense_date <= $" + values.length)
  }

  if (categoryId) {
    values.push(toId(categoryId))
    conditions.push("e.category_id = $" + values.length)
  }

  const where = conditions.join(" and ")

  try {
    const summary = await pool.query(
      `select coalesce(sum(e.amount), 0)::float as total,
              count(*)::int as count,
              to_char(min(e.expense_date), 'YYYY-MM-DD') as first_date,
              to_char(max(e.expense_date), 'YYYY-MM-DD') as last_date
       from expenses e
       where ${where}`,
      values
    )

    const highest = await pool.query(
      `select e.amount::float as amount, e.description, c.name as category_name,
              to_char(e.expense_date, 'YYYY-MM-DD') as expense_date
       from expenses e
       join categories c on c.id = e.category_id
       where ${where}
       order by e.amount desc, e.expense_date desc
       limit 1`,
      values
    )

    const byCategory = await pool.query(
      `select c.name, sum(e.amount)::float as total, count(*)::int as count
       from expenses e
       join categories c on c.id = e.category_id
       where ${where}
       group by c.name
       order by total desc`,
      values
    )

    const byDate = await pool.query(
      `select to_char(e.expense_date, 'YYYY-MM-DD') as date, sum(e.amount)::float as total
       from expenses e
       where ${where}
       group by e.expense_date
       order by e.expense_date`,
      values
    )

    res.json({
      summary: summary.rows[0],
      highest: highest.rows[0] || null,
      byCategory: byCategory.rows,
      byDate: byDate.rows
    })
  } catch (err) {
    next(err)
  }
})

export default router
