import { formatMoney } from "../utils.js"

export default function BarChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.total, 0)
  const biggest = data.length > 0 ? data[0].total : 0

  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-row" key={item.name}>
          <span className="bar-label">{item.name}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: (item.total / biggest) * 100 + "%" }}></div>
          </div>
          <span className="bar-value">
            {formatMoney(item.total)} ({((item.total / total) * 100).toFixed(1)}%)
          </span>
        </div>
      ))}
    </div>
  )
}
