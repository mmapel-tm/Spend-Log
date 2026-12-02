function getVisitorId() {
  let id = localStorage.getItem("spendlog_visitor")

  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem("spendlog_visitor", id)
  }

  return id
}

async function request(path, options = {}) {
  const response = await fetch("/api" + path, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      "x-visitor-id": getVisitorId()
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || "Request failed")
  }

  return data
}

const api = {
  getCategories: () => request("/categories"),
  addCategory: (name) => request("/categories", { method: "POST", body: { name } }),
  updateCategory: (id, name) => request("/categories/" + id, { method: "PUT", body: { name } }),
  deleteCategory: (id) => request("/categories/" + id, { method: "DELETE" }),

  getExpenses: () => request("/expenses"),
  addExpense: (data) => request("/expenses", { method: "POST", body: data }),
  updateExpense: (id, data) => request("/expenses/" + id, { method: "PUT", body: data }),
  deleteExpense: (id) => request("/expenses/" + id, { method: "DELETE" }),

  getReport: (start, end, categoryId) => {
    const params = new URLSearchParams()
    if (start) params.set("start", start)
    if (end) params.set("end", end)
    if (categoryId) params.set("category_id", categoryId)
    return request("/reports?" + params.toString())
  }
}

export default api
