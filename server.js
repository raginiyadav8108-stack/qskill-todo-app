
const express = require("express");
const cors = require("cors");
const { DatabaseSync } = require("node:sqlite");

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(__dirname));

const db = new DatabaseSync("tasks.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER DEFAULT 0
    )
`);

// Get all tasks
app.get("/api/tasks", (req, res) => {
    const tasks = db.prepare("SELECT * FROM tasks").all();
    res.json(tasks.map(task => ({
        ...task,
        completed: Boolean(task.completed)
    })));
});

// Add task
app.post("/api/tasks", (req, res) => {
    const title = req.body.title?.trim();

    if (!title) {
        return res.status(400).json({ message: "Task is required" });
    }

    const result = db.prepare(
        "INSERT INTO tasks (title) VALUES (?)"
    ).run(title);

    res.status(201).json({
        id: Number(result.lastInsertRowid),
        title,
        completed: false
    });
});

// Edit or complete task
app.put("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    const oldTask = db.prepare(
        "SELECT * FROM tasks WHERE id = ?"
    ).get(id);

    if (!oldTask) {
        return res.status(404).json({ message: "Task not found" });
    }

    const title = typeof req.body.title === "string"
        ? req.body.title.trim() : oldTask.title;

    const completed = typeof req.body.completed === "boolean"
        ? Number(req.body.completed) : oldTask.completed;

    if (!title) {
        return res.status(400).json({ message: "Task cannot be empty" });
    }

    db.prepare(
        "UPDATE tasks SET title = ?, completed = ? WHERE id = ?"
    ).run(title, completed, id);

    res.json({
        id,
        title,
        completed: Boolean(completed)
    });
});

// Delete task
app.delete("/api/tasks/:id", (req, res) => {
    db.prepare("DELETE FROM tasks WHERE id = ?")
      .run(Number(req.params.id));

    res.json({ message: "Task deleted" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
