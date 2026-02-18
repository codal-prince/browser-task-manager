class Task{
    constructor(id, title, dueDate) {
        this.id = id;
        this.title = title;
        this.dueDate = new Date(dueDate);
        this.createdAt = new Date();
        this.completed = false;
    }

    markComplete() {
        this.completed = true;
    }

    isOverdue() {
        return !this.completed && new Date() > this.dueDate;
    }
}
let t = new Task(1, "Learn Promises", "2026-03-01");
console.log(t.isOverdue());

class TaskManager {
    constructor() {
        this.tasks = [];
        this.taskId = 0;
    }

    generatedId() {
        this.taskId++;
        return this.taskId;
    }
    
    addTask(title, dueDate) {
        const newTask = new Task(this.generatedId(), title, dueDate);
        this.tasks.push(newTask);

        this.saveToStorage().then(() => {
            this.removeTasks()
        })
    }

    removeTasks(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToStorage().then(() => {
            this.renderTasks();
        });
    }

    toggleComplete(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.markComplete();
            this.saveToStorage().then(() => {
                this.renderTasks();
            });
        }
    }
    renderTasks() {
        console.log(this.tasks);
        const taskList = document.getElementById('taskList');
        taskList.innerHTML = '';
        this.tasks.forEach(task => {
            const li = document.createElement('li');

            let status = task.completed ? 'Completed' : 'Pending';
            let overdue = task.isOverdue() ? " (Overdue)" : "";

            li.innerHTML = `
                ${status} ${task.title} - Due: ${task.dueDate.toDateString()} ${overdue}
                <button onclick="manager.toggleComplete(${task.id})">Complete</button>
                <button onclick="manager.removeTasks(${task.id})">Delete</button>
            `;
            taskList.appendChild(li);

        })
    }
    saveToStorage() {
        return new Promise((resolve) => {
            setTimeout(() => {
            localStorage.setItem("tasks", JSON.stringify(this.tasks));
            resolve();
            }, 500);
        });
    }  
    loadFromStorage(){
        const stored = JSON.parse(localStorage.getItem("tasks")) || [];
        this.tasks = stored.map(taskData => {
            const task = new Task(taskData.id, taskData.title, taskData.dueDate);
            task.completed = taskData.completed;
            task.createdAt = new Date(taskData.createdAt);
            return task;
        });
        if(this.tasks.length > 0) {
            this.taskId = Math.max(...this.tasks.map(t => t.id));
        }
        this.renderTasks();
    }  
}
const manager = new TaskManager();
manager.loadFromStorage();
document.getElementById("addTaskBtn").addEventListener("click", () => {
    const title = document.getElementById("taskTitle").value.trim();
    const date = document.getElementById("taskDate").value;

    if (!title || !date) {
        alert("Please enter both title and due date.");
        return;
    }
    manager.addTask(title, date);
    document.getElementById("taskTitle").value = '';
    document.getElementById("taskDate").value = '';
});

