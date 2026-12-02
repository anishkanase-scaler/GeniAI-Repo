import React from "react";

export default function Dashboard({ goals, plans, navigate }) {
  const tasks = plans.flatMap((p) => p.tasks || []);
  const done = tasks.filter((t) => t.completed).length;
  const activeGoals = goals.filter((g) => g.status === "active");

  const stats = [
    ["Active goals", activeGoals.length],
    ["Study plans", plans.length],
    ["Completed tasks", done],
    ["Progress", tasks.length ? Math.round((done / tasks.length) * 100) + "%" : "0%"],
  ];

  return (
    <>
      <div className="hero">
        <span className="eyebrow">YOUR LEARNING SPACE</span>
        <h1>Make every study hour count.</h1>
        <p>Set clear goals, organize your plans and track your progress.</p>
        <button onClick={() => navigate("Goals")}>Create a study goal</button>
      </div>

      <div className="stats">
        {stats.map(([label, value]) => (
          <article key={label}>
            <small>{label}</small>
            <h2>{value}</h2>
          </article>
        ))}
      </div>

      <section className="panel">
        <h2>Upcoming deadlines</h2>
        {activeGoals
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
          .slice(0, 5)
          .map((g) => (
            <div className="line" key={g._id}>
              <strong>{g.subject}</strong>
              <span>{g.deadline.slice(0, 10)}</span>
            </div>
          ))}
        {!activeGoals.length && <p>No active goals yet.</p>}
      </section>
    </>
  );
}
