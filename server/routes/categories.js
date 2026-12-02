import { Router } from "express"
import pool from "../db.js"
import { checkName, toId } from "../validate.js"

const router = Router()

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `select c.id, c.name, count(e.id)::int as expense_count
       from categories c
       left join expenses e on e.category_id = c.id
       where c.visitor_id = $1
       group by c.id
       order by c.name`,
      [req.visitorId]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

router.post("/", async (req, res, next) => {
  const name = String(req.body.name || "").trim()
  const problem = checkName(name)

  if (problem) return res.status(400).json({ error: problem })

  try {
    const result = await pool.query(
      "insert into categories (visitor_id, name) values ($1, $2) returning id, name",
      [req.visitorId, name]
    )
    res.status(201).json({ ...result.rows[0], expense_count: 0 })
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "That category already exists" })
    }
    next(err)
  }
})

router.put("/:id", async (req, res, next) => {
  const id = toId(req.params.id)
  const name = String(req.body.name || "").trim()
  const problem = checkName(name)

  if (!id) return res.status(400).json({ error: "Invalid category" })
  if (problem) return res.status(400).json({ error: problem })

  try {
    const result = await pool.query(
      "update categories set name = $1 where id = $2 and visitor_id = $3 returning id, name",
      [name, id, req.visitorId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Category not found" })
    }

    res.json(result.rows[0])
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "That category already exists" })
    }
    next(err)
  }
})

router.delete("/:id", async (req, res, next) => {
  const id = toId(req.params.id)

  if (!id) return res.status(400).json({ error: "Invalid category" })

  try {
    const used = await pool.query(
      "select count(*)::int as total from expenses where category_id = $1 and visitor_id = $2",
      [id, req.visitorId]
    )

    if (used.rows[0].total > 0) {
      return res.status(400).json({
        error: "Cannot delete this category because it has " + used.rows[0].total + " expense(s)"
      })
    }

    const result = await pool.query(
      "delete from categories where id = $1 and visitor_id = $2",
      [id, req.visitorId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Category not found" })
    }

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export default router
