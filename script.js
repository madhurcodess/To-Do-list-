class TodoApp {
            constructor() {
                this.tasks = [];
                this.editingId = null;
                this.init();
            }

            init() {
                this.loadTasks();
                this.bindEvents();
                this.render();
            }

            bindEvents() {
                const addBtn = document.getElementById('addBtn');
                const taskInput = document.getElementById('taskInput');

                addBtn.addEventListener('click', () => this.addTask());
                taskInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.addTask();
                    }
                });

                // Clear error message when user starts typing
                taskInput.addEventListener('input', () => {
                    this.hideError();
                });
            }

            addTask() {
                const taskInput = document.getElementById('taskInput');
                const taskText = taskInput.value.trim();

                if (!this.validateTask(taskText)) {
                    return;
                }

                const newTask = {
                    id: Date.now(),
                    text: taskText,
                    completed: false,
                    createdAt: new Date().toISOString()
                };

                this.tasks.unshift(newTask);
                taskInput.value = '';
                this.hideError();
                this.saveTasks();
                this.render();
            }

            validateTask(taskText) {
                if (!taskText) {
                    this.showError('Please enter a task description.');
                    return false;
                }

                if (taskText.length > 200) {
                    this.showError('Task description is too long (max 200 characters).');
                    return false;
                }

                return true;
            }

            showError(message) {
                const errorElement = document.getElementById('errorMessage');
                errorElement.textContent = message;
                errorElement.style.display = 'block';
            }

            hideError() {
                const errorElement = document.getElementById('errorMessage');
                errorElement.style.display = 'none';
            }

            toggleTask(id) {
                const task = this.tasks.find(t => t.id === id);
                if (task) {
                    task.completed = !task.completed;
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

            startEdit(id) {
                this.editingId = id;
                this.render();
            }

            saveEdit(id, newText) {
                const taskText = newText.trim();
                
                if (!this.validateTask(taskText)) {
                    return;
                }

                const task = this.tasks.find(t => t.id === id);
                if (task) {
                    task.text = taskText;
                    this.editingId = null;
                    this.hideError();
                    this.saveTasks();
                    this.render();
                }
            }

            cancelEdit() {
                this.editingId = null;
                this.hideError();
                this.render();
            }

            saveTasks() {
                try {
                    const tasksData = JSON.stringify(this.tasks);
                    // Using a simple in-memory storage for the artifact environment
                    window.todoAppData = tasksData;
                } catch (error) {
                    console.error('Error saving tasks:', error);
                    this.showError('Failed to save tasks. Please try again.');
                }
            }

            loadTasks() {
                try {
                    // Using in-memory storage for the artifact environment
                    const savedTasks = window.todoAppData;
                    if (savedTasks) {
                        this.tasks = JSON.parse(savedTasks);
                    }
                } catch (error) {
                    console.error('Error loading tasks:', error);
                    this.tasks = [];
                }
            }

            render() {
                const todoList = document.getElementById('todoList');
                const emptyState = document.getElementById('emptyState');
                const stats = document.getElementById('stats');

                if (this.tasks.length === 0) {
                    emptyState.style.display = 'block';
                    stats.style.display = 'none';
                    todoList.innerHTML = '';
                    todoList.appendChild(emptyState);
                    return;
                }

                emptyState.style.display = 'none';
                stats.style.display = 'flex';

                const tasksHtml = this.tasks.map(task => {
                    if (this.editingId === task.id) {
                        return this.renderEditTask(task);
                    } else {
                        return this.renderTask(task);
                    }
                }).join('');

                todoList.innerHTML = tasksHtml;
                this.updateStats();
                this.bindTaskEvents();
            }

            renderTask(task) {
                return `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <input type="checkbox" class="task-checkbox" 
                               ${task.completed ? 'checked' : ''} 
                               data-id="${task.id}">
                        <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
                        <div class="task-actions">
                            <button class="edit-btn" data-id="${task.id}">Edit</button>
                            <button class="delete-btn" data-id="${task.id}">Delete</button>
                        </div>
                    </div>
                `;
            }

            renderEditTask(task) {
                return `
                    <div class="task-item">
                        <input type="checkbox" class="task-checkbox" 
                               ${task.completed ? 'checked' : ''} 
                               data-id="${task.id}">
                        <input type="text" class="task-input-edit" 
                               value="${this.escapeHtml(task.text)}" 
                               data-id="${task.id}" 
                               maxlength="200"
                               id="editInput-${task.id}">
                        <div class="task-actions">
                            <button class="save-btn" data-id="${task.id}">Save</button>
                            <button class="cancel-btn">Cancel</button>
                        </div>
                    </div>
                `;
            }

            bindTaskEvents() {
                // Checkbox events
                document.querySelectorAll('.task-checkbox').forEach(checkbox => {
                    checkbox.addEventListener('change', (e) => {
                        const id = parseInt(e.target.getAttribute('data-id'));
                        this.toggleTask(id);
                    });
                });

                // Edit button events
                document.querySelectorAll('.edit-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = parseInt(e.target.getAttribute('data-id'));
                        this.startEdit(id);
                    });
                });

                // Delete button events
                document.querySelectorAll('.delete-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = parseInt(e.target.getAttribute('data-id'));
                        this.deleteTask(id);
                    });
                });

                // Save button events
                document.querySelectorAll('.save-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = parseInt(e.target.getAttribute('data-id'));
                        const input = document.querySelector(`input[data-id="${id}"].task-input-edit`);
                        this.saveEdit(id, input.value);
                    });
                });

                // Cancel button events
                document.querySelectorAll('.cancel-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.cancelEdit();
                    });
                });

                // Enter key for edit inputs
                document.querySelectorAll('.task-input-edit').forEach(input => {
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            const id = parseInt(e.target.getAttribute('data-id'));
                            this.saveEdit(id, e.target.value);
                        } else if (e.key === 'Escape') {
                            this.cancelEdit();
                        }
                    });
                });
            }

            updateStats() {
                const totalTasks = this.tasks.length;
                const completedTasks = this.tasks.filter(t => t.completed).length;
                const pendingTasks = totalTasks - completedTasks;

                document.getElementById('totalTasks').textContent = totalTasks;
                document.getElementById('completedTasks').textContent = completedTasks;
                document.getElementById('pendingTasks').textContent = pendingTasks;
            }

            escapeHtml(text) {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }
        }

        // Initialize the app when the page loads
        document.addEventListener('DOMContentLoaded', () => {
            new TodoApp();
        });