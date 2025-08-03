// To-Do List Application
class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.taskIdCounter = 1;
        
        this.initializeElements();
        this.bindEvents();
        this.loadTasks();
        this.render();
    }
    
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.taskCount = document.getElementById('taskCount');
        this.emptyState = document.getElementById('emptyState');
        this.clearCompleted = document.getElementById('clearCompleted');
        this.filterButtons = document.querySelectorAll('.filter-btn');
    }
    
    bindEvents() {
        // Add task events
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        // Filter events
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });
        
        // Clear completed tasks
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTasks());
        
        // Auto-save on input focus out
        this.taskInput.addEventListener('blur', () => this.saveTasks());
    }
    
    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) {
            this.shakeInput();
            return;
        }
        
        const task = {
            id: this.taskIdCounter++,
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.saveTasks();
        this.render();
        
        // Add success feedback
        this.addBtn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.addBtn.style.transform = '';
        }, 200);
    }
    
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks();
            this.render();
        }
    }
    
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.render();
        }
    }
    
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        const newText = prompt('Edit task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            task.editedAt = new Date().toISOString();
            this.saveTasks();
            this.render();
        }
    }
    
    clearCompletedTasks() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        if (completedCount === 0) return;
        
        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }
    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }
    
    render() {
        const filteredTasks = this.getFilteredTasks();
        
        // Clear task list
        this.taskList.innerHTML = '';
        
        // Show/hide empty state
        if (filteredTasks.length === 0) {
            this.emptyState.style.display = 'block';
            this.taskList.style.display = 'none';
        } else {
            this.emptyState.style.display = 'none';
            this.taskList.style.display = 'block';
            
            // Render tasks
            filteredTasks.forEach(task => {
                this.taskList.appendChild(this.createTaskElement(task));
            });
        }
        
        // Update task counter
        this.updateTaskCounter();
        
        // Update clear button state
        const completedTasks = this.tasks.filter(t => t.completed).length;
        this.clearCompleted.disabled = completedTasks === 0;
    }
    
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-task-id', task.id);
        
        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                 onclick="todoApp.toggleTask(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="edit-btn" onclick="todoApp.editTask(${task.id})" 
                        title="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" onclick="todoApp.deleteTask(${task.id})" 
                        title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return li;
    }
    
    updateTaskCounter() {
        const pendingTasks = this.tasks.filter(t => !t.completed).length;
        const totalTasks = this.tasks.length;
        
        let counterText;
        if (totalTasks === 0) {
            counterText = 'No tasks';
        } else if (pendingTasks === 0) {
            counterText = 'All tasks completed!';
        } else if (pendingTasks === 1) {
            counterText = '1 task remaining';
        } else {
            counterText = `${pendingTasks} tasks remaining`;
        }
        
        this.taskCount.textContent = counterText;
    }
    
    shakeInput() {
        this.taskInput.style.animation = 'none';
        this.taskInput.style.borderColor = '#e74c3c';
        
        setTimeout(() => {
            this.taskInput.style.animation = 'shake 0.5s';
            setTimeout(() => {
                this.taskInput.style.borderColor = '';
                this.taskInput.style.animation = '';
            }, 500);
        }, 10);
    }
    
    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
            localStorage.setItem('todoTaskCounter', this.taskIdCounter.toString());
        } catch (error) {
            console.warn('Could not save tasks to localStorage:', error);
        }
    }
    
    loadTasks() {
        try {
            const savedTasks = localStorage.getItem('todoTasks');
            const savedCounter = localStorage.getItem('todoTaskCounter');
            
            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
            }
            
            if (savedCounter) {
                this.taskIdCounter = parseInt(savedCounter, 10);
            }
            
            // Ensure task counter is always higher than existing task IDs
            if (this.tasks.length > 0) {
                const maxId = Math.max(...this.tasks.map(t => t.id));
                this.taskIdCounter = Math.max(this.taskIdCounter, maxId + 1);
            }
        } catch (error) {
            console.warn('Could not load tasks from localStorage:', error);
            this.tasks = [];
            this.taskIdCounter = 1;
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Export/Import functionality (bonus feature)
    exportTasks() {
        const data = {
            tasks: this.tasks,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    importTasks(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tasks && Array.isArray(data.tasks)) {
                    this.tasks = data.tasks;
                    this.saveTasks();
                    this.render();
                    alert('Tasks imported successfully!');
                } else {
                    alert('Invalid file format');
                }
            } catch (error) {
                alert('Error reading file');
            }
        };
        reader.readAsText(file);
    }
}

// Add shake animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
let todoApp;
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add task from anywhere
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.getElementById('taskInput').value.trim()) {
            todoApp.addTask();
        } else {
            document.getElementById('taskInput').focus();
        }
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        document.getElementById('taskInput').value = '';
        document.getElementById('taskInput').blur();
    }
});

// Auto-focus input on page load
window.addEventListener('load', () => {
    document.getElementById('taskInput').focus();
});