import React, { useState } from "react";

export default function Plans({ goals, plans, run }) {
  const [goalId, setGoal] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [tasks, setTasks] = useState("");
  const [editing, setEditing] = useState(null);

  function reset() {
    setEditing(null);
    setTitle("");
    setNotes("");
    setTasks("");
  }

  async function submit(e) {
    e.preventDefault();
    const lines = tasks
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    const prior = plans.find((p) => p._id === editing);
    const body = {
      title,
      generatedPlan: notes,
      tasks: lines.map((title) => {
        const old = prior?.tasks.find((t) => t.title === title);
        return old || { title };
      }),
    };
    if (!editing) body.goalId = goalId;
    if (
      await run(
        editing ? "/plans/" + editing : "/plans",
        editing ? "PATCH" : "POST",
        body
      )
    )
      reset();
  }

  function startEdit(p) {
    setEditing(p._id);
    setGoal(p.goalId?._id || "");
    setTitle(p.title);
    setNotes(p.generatedPlan);
    setTasks(p.tasks.map((t) => t.title).join("\n"));
  }

  function toggleTask(p, t) {
    run("/plans/" + p._id, "PATCH", {
      tasks: p.tasks.map((x) =>
        x._id === t._id ? { ...x, completed: !x.completed } : x
      ),
    });
  }

  return (
    <>
      <h1>Study plans</h1>

      <section className="panel">
        <h2>{editing ? "Edit plan" : "Create a manual plan"}</h2>
        <form onSubmit={submit}>
          <label>
            Study goal
            <select
              required
              disabled={!!editing}
              value={goalId}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="">Select a goal</option>
              {goals.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.subject}
                </option>
              ))}
            </select>
          </label>
          <label>
            Plan title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Study notes
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <label>
            Tasks (one per line)
            <textarea value={tasks} onChange={(e) => setTasks(e.target.value)} />
          </label>
          <div className="actions">
            <button>{editing ? "Save changes" : "Save plan"}</button>
            {editing ? (
              <button type="button" className="secondary" onClick={reset}>
                Cancel
              </button>
            ) : (
              <button
                type="button"
                className="secondary"
                disabled={!goalId}
                onClick={() => run("/plans/generate", "POST", { goalId })}
              >
                Generate with AI · TODO
              </button>
            )}
          </div>
        </form>
      </section>

      <div className="cards">
        {plans.map((p) => {
          const total = p.tasks.length;
          const done = p.tasks.filter((t) => t.completed).length;
          return (
            <article key={p._id}>
              <span className="tag">{p.goalId?.subject || "Study plan"}</span>
              <h2>{p.title}</h2>
              <p className="notes">{p.generatedPlan}</p>
              <progress max={total || 1} value={done} />
              <small>
                {done} / {total} tasks completed
              </small>
              {p.tasks.map((t) => (
                <label className="task" key={t._id}>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTask(p, t)}
                  />
                  <span>{t.title}</span>
                </label>
              ))}
              <div className="actions">
                <button className="secondary" onClick={() => startEdit(p)}>
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("Delete this plan?")) run("/plans/" + p._id, "DELETE");
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!plans.length && <p>No saved plans yet.</p>}
    </>
  );
}
