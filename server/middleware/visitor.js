import pool from "../db.js"

const defaultCategories = ["Food", "Transport", "Bills", "School", "Shopping", "Other"]

export default async function visitor(req, res, next) {
  const id = req.get("x-visitor-id")

  if (!id || !/^[a-zA-Z0-9-]{10,64}$/.test(id)) {
    return res.status(400).json({ error: "Missing visitor id" })
  }

  try {
    const result = await pool.query(
      "insert into visitors (visitor_id) values ($1) on conflict do nothing returning visitor_id",
      [id]
    )

    if (result.rowCount === 1) {
      await pool.query(
        "insert into categories (visitor_id, name) select $1, unnest($2::text[])",
        [id, defaultCategories]
      )
    }

    req.visitorId = id
    next()
  } catch (err) {
    next(err)
  }
}
