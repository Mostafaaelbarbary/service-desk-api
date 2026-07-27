import "./StatCard.css";

type StatCardProps = {
  title: string;
  value: number;
  type: "open" | "progress" | "resolved";
};

function StatCard({ title, value, type }: StatCardProps) {
  return (
    <div className={`stat-card stat-card-${type}`}>
      <div className="stat-card-icon">
        {type === "open" && "!"}
        {type === "progress" && "↻"}
        {type === "resolved" && "✓"}
      </div>

      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

export default StatCard;