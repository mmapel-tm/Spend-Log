import { formatMoney } from "../utils.js"

export default function DailyChart({ data }) {
  const biggest = Math.max(...data.map((item) => item.total))

  return (
    <div className="daily-scroll">
      <div className="daily-chart">
        {data.map((item) => (
          <div className="daily-col" key={item.date} title={item.date + ": " + formatMoney(item.total)}>
            <span className="daily-amount">{Math.round(item.total)}</span>
            <div className="daily-bar" style={{ height: (item.total / biggest) * 140 + "px" }}></div>
            <span className="daily-date">{item.date.slice(5)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
