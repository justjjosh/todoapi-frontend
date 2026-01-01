/**
 * TodoList Component
 * Manages the list of todos
 */

import { TodoItem } from './TodoItem.js';

export class TodoList {
    constructor(containerElement, onUpdate, onDelete) {
        this.container = containerElement;
        this.onUpdate = onUpdate;
        this.onDelete = onDelete;
    }

    /**
     * Render the list of todos
     * @param {Array} todos - Array of todo objects
     */
    render(todos) {
        // Clear existing items
        this.container.innerHTML = '';

        if (!todos || todos.length === 0) {
            return;
        }

        // Create and append todo items
        todos.forEach(todo => {
            const todoItem = new TodoItem(todo, this.onUpdate, this.onDelete);
            const element = todoItem.render();
            this.container.appendChild(element);
        });
    }

    /**
     * Update a single todo item in the list
     * @param {Object} updatedTodo - Updated todo object
     */
    updateItem(updatedTodo) {
        const existingItem = this.container.querySelector(`[data-todo-id="${updatedTodo.id}"]`);

        if (existingItem) {
            const todoItem = new TodoItem(updatedTodo, this.onUpdate, this.onDelete);
            const newElement = todoItem.render();
            existingItem.replaceWith(newElement);
        }
    }

    /**
     * Remove a todo item from the list
     * @param {number} todoId - ID of todo to remove
     */
    removeItem(todoId) {
        const item = this.container.querySelector(`[data-todo-id="${todoId}"]`);
        if (item) {
            item.remove();
        }
    }

    /**
     * Add a new todo item to the beginning of the list
     * @param {Object} todo - Todo object to add
     */
    addItem(todo) {
        const todoItem = new TodoItem(todo, this.onUpdate, this.onDelete);
        const element = todoItem.render();
        this.container.insertBefore(element, this.container.firstChild);
    }
}
