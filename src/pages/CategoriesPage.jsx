import { useEffect, useState } from "react"
import api from "../api.js"

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState("")
  const [error, setError] = useState("")

  async function load() {
    try {
      setCategories(await api.getCategories())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function startEdit(category) {
    setEditingId(category.id)
    setEditName(category.name)
    setError("")
  }

  async function saveEdit(id) {
    setError("")

    try {
      await api.updateCategory(id, editName.trim())
      setEditingId(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm("Delete category " + category.name + "?")) return

    setError("")

    try {
      await api.deleteCategory(category.id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="card">
      <h2>Categories</h2>

      {error && <p className="error">{error}</p>}

      {categories.map((category) => (
        <div className="expense" key={category.id}>
          {editingId === category.id ? (
            <input
              type="text"
              maxLength={30}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          ) : (
            <div className="expense-info">
              <strong>{category.name}</strong>
              <span className="muted">{category.expense_count} expense(s)</span>
            </div>
          )}

          <div className="row">
            {editingId === category.id ? (
              <>
                <button className="small" onClick={() => saveEdit(category.id)}>
                  Save
                </button>
                <button className="small gray" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button className="small" onClick={() => startEdit(category)}>
                  Edit
                </button>
                <button className="small red" onClick={() => handleDelete(category)}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      ))}

      <p className="muted">To add a new category, use "+ Add category" in the Add Expense form.</p>
    </div>
  )
}
