import { useState, useEffect } from "react";
import "./App.css";

const STORAGE_KEY = "task-manager:tasks";
const FILTERS = ["All", "Active", "Completed"];

// Read saved tasks once, when the app first loads.
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // Save to localStorage every time the task list changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTasks([{ id: Date.now(), title, done: false }, ...tasks]);
    setText("");
  };

  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.title);
  };

  const saveEdit = (id) => {
    const title = editText.trim();
    if (title) setTasks(tasks.map((t) => (t.id === id ? { ...t, title } : t)));
    setEditingId(null);
  };

  const visible = tasks.filter((t) =>
    filter === "Active" ? !t.done : filter === "Completed" ? t.done : true
  );
  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <h1>Today</h1>
      <p className="count">
        {remaining === 0
          ? tasks.length ? "All tasks done" : "No tasks yet"
          : `${remaining} ${remaining === 1 ? "task" : "tasks"} left`}
      </p>

      <form className="add" onSubmit={addTask}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New task"
        />
        <button type="submit">Add task</button>
      </form>

      <div className="filters" role="group" aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={f === filter ? "active" : ""}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="list">
        {visible.map((task) => (
          <li key={task.id} className={task.done ? "done" : ""}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task.id)}
              aria-label={`Mark "${task.title}" as done`}
            />
            {editingId === task.id ? (
              <input
                className="edit"
                autoFocus
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={() => saveEdit(task.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveEdit(task.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
              />
            ) : (
              <span className="title" onDoubleClick={() => startEdit(task)}>
                {task.title}
              </span>
            )}
            <button className="link" onClick={() => startEdit(task)}>Edit</button>
            <button className="link danger" onClick={() => deleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="empty">
          {tasks.length === 0 ? "Add your first task above." : `No ${filter.toLowerCase()} tasks.`}
        </p>
      )}

      {tasks.some((t) => t.done) && (
        <button className="clear" onClick={() => setTasks(tasks.filter((t) => !t.done))}>
          Clear completed
        </button>
      )}
    </main>
  );
}