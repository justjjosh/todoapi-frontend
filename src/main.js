/**
 * Main Application Entry Point
 * Orchestrates the todo app functionality
 */

import './styles/main.css';
import './styles/animations.css';
import './styles/components.css';

import todoApi from './api/todoApi.js';
import { TodoList } from './components/TodoList.js';
import { TodoForm } from './components/TodoForm.js';

class TodoApp {
    constructor() {
        this.todos = [];
        this.isLoading = false;

        // DOM elements
        this.todoListElement = document.getElementById('todo-list');
        this.loadingState = document.getElementById('loading-state');
        this.errorState = document.getElementById('error-state');
        this.emptyState = document.getElementById('empty-state');
        this.retryBtn = document.querySelector('.btn-retry');

        // Verdant elements
        this.statsSection = document.getElementById('stats-section');
        this.totalTasksEl = document.getElementById('total-tasks');
        this.completedTasksEl = document.getElementById('completed-tasks');
        this.pendingTasksEl = document.getElementById('pending-tasks');
        this.encouragementEl = document.getElementById('encouragement');
        this.dailyFocusEl = document.getElementById('daily-focus');

        // Daily affirmations for calm mindset
        this.affirmations = [
            'Take a deep breath. One task at a time.',
            'Progress, not perfection. You\'re doing great.',
            'Small steps lead to big changes.',
            'Be gentle with yourself today.',
            'Every completed task is a victory.',
            'Focus on what matters most right now.',
            'You have enough time for what\'s important.',
            'Celebrate your progress, however small.'
        ];

        // Components
        this.todoList = new TodoList(
            this.todoListElement,
            (todo, isEdit) => this.handleTodoUpdate(todo, isEdit),
            (todoId) => this.handleTodoDelete(todoId)
        );

        this.todoForm = new TodoForm(
            document.getElementById('todo-form'),
            (data, isEdit, todoId) => this.handleFormSubmit(data, isEdit, todoId)
        );

        this.init();
    }

    /**
     * Initialize the app
     */
    async init() {
        this.retryBtn.addEventListener('click', () => this.loadTodos());
        this.setDailyAffirmation();
        await this.loadTodos();
    }

    /**
     * Load all todos from the API
     */
    async loadTodos() {
        this.setLoadingState(true);
        this.hideError();

        try {
            this.todos = await todoApi.fetchTodos();
            this.renderTodos();
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.setLoadingState(false);
        }
    }

    /**
     * Render todos to the UI
     */
    renderTodos() {
        if (this.todos.length === 0) {
            this.showEmptyState();
            this.hideStats();
        } else {
            this.hideEmptyState();
            this.todoList.render(this.todos);
            this.updateStats();
        }
    }

    /**
     * Handle form submission (create or update)
     */
    async handleFormSubmit(data, isEditMode, todoId) {
        try {
            if (isEditMode) {
                // Update existing todo
                const updatedTodo = await todoApi.updateTodo(todoId, data);

                // Update in local state
                const index = this.todos.findIndex(t => t.id === todoId);
                if (index !== -1) {
                    this.todos[index] = updatedTodo;
                }

                // Update in UI
                this.todoList.updateItem(updatedTodo);
            } else {
                // Create new todo
                const newTodo = await todoApi.createTodo(data);

                // Add to local state
                this.todos.unshift(newTodo);

                // Add to UI
                this.hideEmptyState();
                this.todoList.addItem(newTodo);
            }
        } catch (error) {
            throw error; // Let form handle the error
        }
    }

    /**
     * Handle todo update from list
     */
    handleTodoUpdate(todo, isEditMode) {
        if (isEditMode) {
            // Switch form to edit mode
            this.todoForm.setEditMode(todo);

            // Scroll to form
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        } else {
            // Just update the local state (checkbox toggle)
            const index = this.todos.findIndex(t => t.id === todo.id);
            if (index !== -1) {
                this.todos[index] = todo;
            }
            // Update stats display
            this.updateStats();
        }
    }

    /**
     * Handle todo deletion
     */
    handleTodoDelete(todoId) {
        // Remove from local state
        this.todos = this.todos.filter(t => t.id !== todoId);

        // Remove from UI
        this.todoList.removeItem(todoId);

        // Show empty state if no todos left
        if (this.todos.length === 0) {
            this.showEmptyState();
            this.hideStats();
        } else {
            this.updateStats();
        }
    }

    /**
     * Set loading state
     */
    setLoadingState(isLoading) {
        this.isLoading = isLoading;

        if (isLoading) {
            this.loadingState.style.display = 'block';
            this.todoListElement.style.display = 'none';
            this.emptyState.style.display = 'none';
        } else {
            this.loadingState.style.display = 'none';
            this.todoListElement.style.display = 'flex';
        }
    }

    /**
     * Show error state
     */
    showError(message) {
        this.errorState.querySelector('.error-message').textContent = message;
        this.errorState.style.display = 'block';
        this.todoListElement.style.display = 'none';
        this.emptyState.style.display = 'none';
    }

    /**
     * Hide error state
     */
    hideError() {
        this.errorState.style.display = 'none';
    }

    /**
     * Show empty state
     */
    showEmptyState() {
        this.emptyState.style.display = 'block';
        this.todoListElement.style.display = 'none';
    }

    /**
     * Hide empty state
     */
    hideEmptyState() {
        this.emptyState.style.display = 'none';
    }

    /**
     * Update stats display
     */
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;

        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.pendingTasksEl.textContent = pending;

        // Show stats section
        this.statsSection.style.display = 'block';

        // Update encouragement message
        this.updateEncouragement(completed, total);
    }

    /**
     * Hide stats section
     */
    hideStats() {
        this.statsSection.style.display = 'none';
    }

    /**
     * Update encouragement message based on progress
     */
    updateEncouragement(completed, total) {
        const messages = {
            all: '🌟 All done! Time to relax and recharge.',
            most: '✨ Almost there! You\'re doing wonderfully.',
            some: '🌿 Great progress! Keep that momentum going.',
            started: '💚 You\'ve begun! That\'s the hardest part.',
            none: '🍃 Ready to accomplish great things today!'
        };

        let message;
        if (completed === total) {
            message = messages.all;
        } else if (completed / total >= 0.75) {
            message = messages.most;
        } else if (completed / total >= 0.5) {
            message = messages.some;
        } else if (completed > 0) {
            message = messages.started;
        } else {
            message = messages.none;
        }

        this.encouragementEl.textContent = message;
    }

    /**
     * Set daily affirmation (rotates based on day)
     */
    setDailyAffirmation() {
        const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        const affirmationIndex = dayOfYear % this.affirmations.length;
        this.dailyFocusEl.textContent = this.affirmations[affirmationIndex];
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
