class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.getMaxId() + 1;
        this.maxTasks = 10;
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.updateCounters();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.activeTasks = document.getElementById('activeTasks');
        this.completedTasks = document.getElementById('completedTasks');
        this.deletedTasks = document.getElementById('deletedTasks');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
        this.deletedCount = document.getElementById('deletedCount');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
    }

    loadTasks() {
        const saved = localStorage.getItem('todoTasks');
        return saved ? JSON.parse(saved) : [];
    }

    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    getMaxId() {
        return this.tasks.length > 0 ? Math.max(...this.tasks.map(task => task.id)) : 0;
    }

    addTask() {
        const text = this.taskInput.value.trim();
        
        if (!text) {
            this.taskInput.focus();
            this.taskInput.style.borderColor = '#ff6b6b';
            setTimeout(() => {
                this.taskInput.style.borderColor = '#b39ddb';
            }, 1000);
            return;
        }

        const activeTasksCount = this.tasks.filter(task => task.status === 'active').length;
        if (activeTasksCount >= this.maxTasks) {
            alert(`Você já tem ${this.maxTasks} tarefas ativas. Complete ou exclua algumas antes de adicionar mais.`);
            return;
        }

        const capitalizedText = text.charAt(0).toUpperCase() + text.slice(1);
        
        const newTask = {
            id: this.taskIdCounter++,
            text: capitalizedText,
            status: 'active',
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.taskInput.value = '';
        this.saveTasks();
        this.renderTasks();
        this.updateCounters();


        this.addBtn.classList.add('bounce');
        setTimeout(() => {
            this.addBtn.classList.remove('bounce');
        }, 600);
    }

    toggleTaskStatus(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && task.status !== 'deleted') {
            task.status = task.status === 'active' ? 'completed' : 'active';
            this.saveTasks();
            this.renderTasks();
            this.updateCounters();
        }
    }

    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = 'deleted';
            this.saveTasks();
            this.renderTasks();
            this.updateCounters();
        }
    }

    restoreTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && task.status === 'deleted') {
            task.status = 'active';
            this.saveTasks();
            this.renderTasks();
            this.updateCounters();
        }
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item ${task.status} fade-in`;
        
        const isDeleted = task.status === 'deleted';
        const isCompleted = task.status === 'completed';
        
        taskDiv.innerHTML = `
            ${!isDeleted ? `
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${isCompleted ? 'checked' : ''}
                    onchange="todoApp.toggleTaskStatus(${task.id})"
                >
            ` : ''}
            <div class="task-text ${task.status}">${task.text}</div>
            <div class="task-actions">
                ${!isDeleted ? `
                    <button class="delete-btn" onclick="todoApp.deleteTask(${task.id})">
                        🗑️ Excluir
                    </button>
                ` : `
                    <button class="restore-btn" onclick="todoApp.restoreTask(${task.id})">
                        ↩️ Restaurar
                    </button>
                `}
            </div>
        `;

        return taskDiv;
    }

    renderTasks() {
        this.activeTasks.innerHTML = '';
        this.completedTasks.innerHTML = '';
        this.deletedTasks.innerHTML = '';


        const activeTasks = this.tasks.filter(task => task.status === 'active');
        const completedTasks = this.tasks.filter(task => task.status === 'completed');
        const deletedTasks = this.tasks.filter(task => task.status === 'deleted');


        if (activeTasks.length > 0) {
            activeTasks.forEach(task => {
                this.activeTasks.appendChild(this.createTaskElement(task));
            });
        } else {
            this.activeTasks.innerHTML = '<div class="empty-state">🎯 Nenhuma tarefa ativa</div>';
        }


        if (completedTasks.length > 0) {
            completedTasks.forEach(task => {
                this.completedTasks.appendChild(this.createTaskElement(task));
            });
        } else {
            this.completedTasks.innerHTML = '<div class="empty-state">✅ Nenhuma tarefa concluída</div>';
        }


        if (deletedTasks.length > 0) {
            deletedTasks.forEach(task => {
                this.deletedTasks.appendChild(this.createTaskElement(task));
            });
        } else {
            this.deletedTasks.innerHTML = '<div class="empty-state">🗑️ Lixeira vazia</div>';
        }
    }

    updateCounters() {
        const activeCount = this.tasks.filter(task => task.status === 'active').length;
        const completedCount = this.tasks.filter(task => task.status === 'completed').length;
        const deletedCount = this.tasks.filter(task => task.status === 'deleted').length;

        this.activeCount.textContent = activeCount;
        this.completedCount.textContent = completedCount;
        this.deletedCount.textContent = deletedCount;
    }
}


const todoApp = new TodoApp();