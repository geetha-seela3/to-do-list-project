
import { useEffect, useState } from "react";
import axios from "axios";
import { useTheme } from "./context/ThemeContext";
import "./App.css";

const API = "http://localhost:8080/api/tasks";

function App() {
  const { dark, toggleTheme } = useTheme();

  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("Study");
  const [priority, setPriority] = useState("Medium");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH: Get all tasks
  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);

      if (!response.ok) throw new Error("Failed to load tasks");

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError("Cannot connect to backend. Check your server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // AXIOS: Add task
  const addTask = async () => {
    if (!task.trim()) return;

    try {
      const response = await axios.post(API, {
        title: task.trim(),
        category,
        priority,
        completed: false
      });

      setTasks(prev => [...prev, response.data]);
      setTask("");
      setError("");
    } catch {
      setError("Unable to add task.");
    }
  };

  // AXIOS: Update task
  const updateTask = async (item, changes) => {
    try {
      const updated = { ...item, ...changes };

      const response = await axios.put(
        `${API}/${item.id}`,
        updated
      );

      setTasks(prev =>
        prev.map(t => t.id === item.id ? response.data : t)
      );
      setError("");
    } catch {
      setError("Unable to update task.");
    }
  };

  // AXIOS: Edit task
  const editTask = (item) => {
    const newTitle = prompt("Edit your task:", item.title);

    if (newTitle?.trim()) {
      updateTask(item, { title: newTitle.trim() });
    }
  };

  // AXIOS: Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      setError("");
    } catch {
      setError("Unable to delete task.");
    }
  };

  // Search and filter
  const visibleTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Pending" && !t.completed) ||
      (filter === "Completed" && t.completed);

    return matchesSearch && matchesFilter;
  });

  const completed = tasks.filter(t => t.completed).length;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <div className={dark ? "app dark" : "app"}>
      <main className="container">

        <header>
          <div>
            <p className="tag">YOUR DAILY PLANNER</p>
            <h1>To-Do List  ✨</h1>
            <p>Plan smart. Stay focused. Get things done.</p>
          </div>

          <button className="theme" onClick={toggleTheme}>
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </header>

        <section className="stats">
          <div><h2>{tasks.length}</h2><p>Total</p></div>
          <div><h2>{completed}</h2><p>Completed</p></div>
          <div><h2>{tasks.length - completed}</h2><p>Pending</p></div>
        </section>

        <section className="progress">
          <div>
            <span>Overall Progress</span>
            <b>{progress}%</b>
          </div>
          <div className="bar">
            <div style={{ width: `${progress}%` }} />
          </div>
        </section>

        <section className="form">
          <input
            value={task}
            onChange={e => setTask(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addTask()}
            placeholder="What needs to be done?"
          />

          <div className="options">
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option>Study</option>
              <option>Work</option>
              <option>Personal</option>
              <option>Shopping</option>
            </select>

            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            <button onClick={addTask}>+ Add Task</button>
          </div>
        </section>

        <input
          className="search"
          placeholder="🔍 Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <nav className="filters">
          {["All", "Pending", "Completed"].map(item => (
            <button
              key={item}
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="message">Loading tasks...</p>
        ) : (
          <section className="task-list">
            {visibleTasks.length === 0 ? (
              <p className="empty">🌸 No tasks found!</p>
            ) : (
              visibleTasks.map(item => (
                <article className="task" key={item.id}>
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() =>
                      updateTask(item, { completed: !item.completed })
                    }
                  />

                  <div className="task-info">
                    <span className={item.completed ? "done" : ""}>
                      {item.title}
                    </span>
                    <small>{item.category}</small>
                  </div>

                  <span className={`priority ${item.priority.toLowerCase()}`}>
                    {item.priority}
                  </span>

                  <button onClick={() => editTask(item)}>✏️</button>
                  <button onClick={() => deleteTask(item.id)}>🗑️</button>
                </article>
              ))
            )}
          </section>
        )}

        <footer>Small steps every day lead to big results 💜</footer>
      </main>
    </div>
  );
}

export default App;
