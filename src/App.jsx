import { useState } from "react"
import ExpensesPage from "./pages/ExpensesPage.jsx"
import ReportsPage from "./pages/ReportsPage.jsx"
import CategoriesPage from "./pages/CategoriesPage.jsx"

export default function App() {
  const [page, setPage] = useState("expenses")

  return (
    <div className="app">
      <header className="header">
        <h1>SpendLog</h1>
        <p>Personal expense tracker</p>
      </header>

      <nav className="tabs">
        <button className={page === "expenses" ? "tab active" : "tab"} onClick={() => setPage("expenses")}>
          Expenses
        </button>
        <button className={page === "reports" ? "tab active" : "tab"} onClick={() => setPage("reports")}>
          Reports
        </button>
        <button className={page === "categories" ? "tab active" : "tab"} onClick={() => setPage("categories")}>
          Categories
        </button>
      </nav>

      <main>
        {page === "expenses" && <ExpensesPage />}
        {page === "reports" && <ReportsPage />}
        {page === "categories" && <CategoriesPage />}
      </main>
    </div>
  )
}
