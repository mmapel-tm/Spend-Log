import { useEffect, useState } from "react"
import api from "../api.js"
import { cleanAmount, isValidAmount, today, MAX_AMOUNT } from "../utils.js"

function emptyForm() {
  return { amount: "", category_id: "", expense_date: today(), description: "" }
}

export default function ExpenseForm({ categories, editing, onSaved, onCancel, onCategoryAdded }) {
  const [form, setForm] = useState(emptyForm())
  const [error, setError] = useState("")
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editing) {
      setForm({
        amount: String(editing.amount),
        category_id: String(editing.category_id),
        expense_date: editing.expense_date,
        description: editing.description
      })
    } else {
      setForm(emptyForm())
    }
    setError("")
  }, [editing])

  useEffect(() => {
    if (!form.category_id && categories.length > 0) {
      setForm((current) => ({ ...current, category_id: String(categories[0].id) }))
    }
  }, [categories, form.category_id])

  function handleAmount(e) {
    setForm({ ...form, amount: cleanAmount(e.target.value, form.amount) })
  }

  async function handleAddCategory() {
    setError("")

    try {
      const created = await api.addCategory(newName.trim())
      await onCategoryAdded()
      setForm((current) => ({ ...current, category_id: String(created.id) }))
      setNewName("")
      setShowNew(false)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")

    const amount = form.amount.replace(/\.$/, "")

    if (!isValidAmount(amount)) {
      setError("Enter an amount like 150 or 150.50. It cannot start with a dot.")
      return
    }

    if (!form.category_id) {
      setError("Please choose a category")
      return
    }

    if (!form.expense_date) {
      setError("Please choose a date")
      return
    }

    const data = {
      amount,
      category_id: Number(form.category_id),
      expense_date: form.expense_date,
      description: form.description
    }

    setSaving(true)

    try {
      if (editing) {
        await api.updateExpense(editing.id, data)
      } else {
        await api.addExpense(data)
      }
      setForm(emptyForm())
      await onSaved()
    } catch (err) {
      setError(err.message)
    }

    setSaving(false)
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{editing ? "Edit Expense" : "Add Expense"}</h2>

      {error && <p className="error">{error}</p>}

      <label>Amount (₱)</label>
      <input
        type="text"
        inputMode="decimal"
        placeholder="0"
        value={form.amount}
        onChange={handleAmount}
        onKeyDown={(e) => {
          if ((e.key === "." || e.key === ",") && form.amount === "") e.preventDefault()
        }}
      />
      <small>Up to {MAX_AMOUNT.toLocaleString()}, 2 decimals max. Cannot start with a dot.</small>

      <label>Category</label>
      <select
        value={form.category_id}
        onChange={(e) => setForm({ ...form, category_id: e.target.value })}
      >
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {!showNew && (
        <button type="button" className="link" onClick={() => setShowNew(true)}>
          + Add category
        </button>
      )}

      {showNew && (
        <div className="row">
          <input
            type="text"
            placeholder="New category name"
            maxLength={30}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="button" className="small" onClick={handleAddCategory}>
            Add
          </button>
          <button type="button" className="small gray" onClick={() => setShowNew(false)}>
            Cancel
          </button>
        </div>
      )}

      <label>Date</label>
      <input
        type="date"
        value={form.expense_date}
        onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
      />

      <label>Description (optional)</label>
      <input
        type="text"
        maxLength={100}
        placeholder="What was it for?"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />

      <div className="row">
        <button type="submit" disabled={saving}>
          {editing ? "Save Changes" : "Add Expense"}
        </button>
        {editing && (
          <button type="button" className="gray" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
