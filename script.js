
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

const API = "http://localhost:3000/api/tasks";

async function loadTasks() {
    const response = await fetch(API);
    const tasks = await response.json();

    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = task.title;

        if (task.completed) {
            span.classList.add("completed");
        }

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.onclick = async () => {
            const newTitle = prompt("Edit your task:", task.title);

            if (newTitle === null || !newTitle.trim()) return;

            await fetch(`${API}/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: newTitle.trim() })
            });

            loadTasks();
        };

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.onclick = async () => {
            await fetch(`${API}/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ completed: !task.completed })
            });

            loadTasks();
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = async () => {
            await fetch(`${API}/${task.id}`, {
                method: "DELETE"
            });

            loadTasks();
        };

        li.append(span, editBtn, completeBtn, deleteBtn);
        taskList.appendChild(li);
    });
}

addBtn.onclick = async () => {
    const title = taskInput.value.trim();

    if (!title) {
        alert("Please enter a task!");
        return;
    }

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
    });

    taskInput.value = "";
    loadTasks();
};

loadTasks();
