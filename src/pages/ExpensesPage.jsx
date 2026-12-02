import { useEffect, useState } from "react"
import api from "../api.js"
import ExpenseForm from "../components/ExpenseForm.jsx"
import { formatDate, formatMoney } from "../utils.js"

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  async function loadCategories() {
    setCategories(await api.getCategories())
  }

  async function loadExpenses() {
    setExpenses(await api.getExpenses())
  }

  async function loadAll() {
    try {
      await Promise.all([loadCategories(), loadExpenses()])
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function handleSaved() {
    setEditing(null)
    await loadExpenses()
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this expense?")) return

    try {
      await api.deleteExpense(id)
      if (editing && editing.id === id) setEditing(null)
      await loadExpenses()
    } catch (err) {
      setError(err.message)
    }
  }

  const total = expenses.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div>
      {error && <p className="error">{error}</p>}

      <ExpenseForm
        categories={categories}
        editing={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
        onCategoryAdded={loadCategories}
      />

      <div className="card">
        <h2>All Expenses</h2>

        {loading && <p>Loading...</p>}
        {!loading && expenses.length === 0 && <p className="muted">No expenses yet.</p>}

        {expenses.map((expense) => (
          <div className="expense" key={expense.id}>
            <div className="expense-info">
              <strong>{formatMoney(expense.amount)}</strong>
              <span>
                {expense.category_name} · {formatDate(expense.expense_date)}
              </span>
              {expense.description && <span className="muted">{expense.description}</span>}
            </div>
            <div className="row">
              <button className="small" onClick={() => setEditing(expense)}>
                Edit
              </button>
              <button className="small red" onClick={() => handleDelete(expense.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}

        {expenses.length > 0 && <p className="total">Total: {formatMoney(total)}</p>}
      </div>
    </div>
  )
}
