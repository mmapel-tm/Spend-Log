import { useEffect, useState } from "react"
import api from "../api.js"
import BarChart from "../components/BarChart.jsx"
import DailyChart from "../components/DailyChart.jsx"
import { formatDate, formatMoney } from "../utils.js"

function countDays(start, end) {
  const difference = new Date(end) - new Date(start)
  return Math.round(difference / 86400000) + 1
}

export default function ReportsPage() {
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [categories, setCategories] = useState([])
  const [report, setReport] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    api.getCategories().then(setCategories).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (start && end && end < start) {
      setError("End date cannot be earlier than start date")
      setReport(null)
      return
    }

    setError("")

    api
      .getReport(start, end, categoryId)
      .then(setReport)
      .catch((err) => setError(err.message))
  }, [start, end, categoryId])

  function resetFilters() {
    setStart("")
    setEnd("")
    setCategoryId("")
  }

  function renderInsights() {
    const { summary, highest, byCategory, byDate } = report

    const firstDate = start || summary.first_date
    const lastDate = end || summary.last_date
    const days = countDays(firstDate, lastDate)
    const topCategory = byCategory[0]
    const topDay = byDate.reduce((best, item) => (item.total > best.total ? item : best), byDate[0])

    return (
      <div className="card">
        <h2>Insights</h2>

        <div className="insights">
          <div className="insight">
            <span>Total spent</span>
            <strong>{formatMoney(summary.total)}</strong>
          </div>
          <div className="insight">
            <span>Number of expenses</span>
            <strong>{summary.count}</strong>
          </div>
          <div className="insight">
            <span>Average per expense</span>
            <strong>{formatMoney(summary.total / summary.count)}</strong>
          </div>
          <div className="insight">
            <span>Average per day ({days} days)</span>
            <strong>{formatMoney(summary.total / days)}</strong>
          </div>
          <div className="insight">
            <span>Highest expense</span>
            <strong>{formatMoney(highest.amount)}</strong>
            <small>
              {highest.category_name} · {formatDate(highest.expense_date)}
            </small>
          </div>
          <div className="insight">
            <span>Top category</span>
            <strong>{topCategory.name}</strong>
            <small>
              {formatMoney(topCategory.total)} ({((topCategory.total / summary.total) * 100).toFixed(1)}%)
            </small>
          </div>
          <div className="insight">
            <span>Biggest spending day</span>
            <strong>{formatDate(topDay.date)}</strong>
            <small>{formatMoney(topDay.total)}</small>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <h2>Reports</h2>

        <div className="filters">
          <div>
            <label>Start date</label>
            <input type="date" value={start} max={end || undefined} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <label>End date</label>
            <input type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <div>
            <label>Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button className="small gray" onClick={resetFilters}>
          Reset filters
        </button>

        {error && <p className="error">{error}</p>}
      </div>

      {report && report.summary.count === 0 && (
        <div className="card">
          <p className="muted">No expenses found for these filters.</p>
        </div>
      )}

      {report && report.summary.count > 0 && (
        <>
          {renderInsights()}

          <div className="card">
            <h2>Spending by Category</h2>
            <BarChart data={report.byCategory} />
          </div>

          <div className="card">
            <h2>Spending per Day</h2>
            <DailyChart data={report.byDate} />
          </div>

          <div className="card">
            <h2>Category Summary</h2>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Expenses</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {report.byCategory.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.count}</td>
                    <td>{formatMoney(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
