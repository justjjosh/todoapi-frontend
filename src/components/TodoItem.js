/**
 * TodoItem Component
 * Renders individual todo items with actions
 */

import todoApi from '../api/todoApi.js';

export class TodoItem {
    constructor(todo, onUpdate, onDelete) {
        this.todo = todo;
        this.onUpdate = onUpdate;
        this.onDelete = onDelete;
    }

    /**
     * Create and return the todo item element
     * @returns {HTMLElement}
     */
    render() {
        const li = document.createElement('li');
        li.className = 'todo-item fade-in';
        li.dataset.todoId = this.todo.id;

        if (this.todo.completed) {
            li.classList.add('completed');
        }

        const contentDiv = document.createElement('div');
        contentDiv.className = 'todo-content';

        // Checkbox wrapper
        const checkboxWrapper = document.createElement('div');
        checkboxWrapper.className = 'todo-checkbox-wrapper';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = this.todo.completed;
        checkbox.addEventListener('change', () => this.handleToggleComplete(li, checkbox));

        checkboxWrapper.appendChild(checkbox);

        // Text content
        const textDiv = document.createElement('div');
        textDiv.className = 'todo-text';

        const title = document.createElement('h3');
        title.className = 'todo-title';
        title.textContent = this.todo.title;

        textDiv.appendChild(title);

        if (this.todo.description && this.todo.description.trim()) {
            const description = document.createElement('p');
            description.className = 'todo-description';
            description.textContent = this.todo.description;
            textDiv.appendChild(description);
        }

        // Actions
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'todo-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn-edit btn-small';
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.addEventListener('click', () => this.handleEdit());

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete btn-small';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.addEventListener('click', () => this.handleDelete(li));

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        // Assemble
        contentDiv.appendChild(checkboxWrapper);
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(actionsDiv);

        li.appendChild(contentDiv);

        return li;
    }

    /**
     * Handle checkbox toggle
     */
    async handleToggleComplete(element, checkbox) {
        const previousState = checkbox.checked;

        try {
            element.classList.add('updating');

            const updatedTodo = await todoApi.updateTodo(this.todo.id, {
                completed: checkbox.checked
            });

            this.todo = updatedTodo;

            if (updatedTodo.completed) {
                element.classList.add('completed');
            } else {
                element.classList.remove('completed');
            }

            this.onUpdate(updatedTodo);
        } catch (error) {
            // Revert on error
            checkbox.checked = !previousState;
            element.classList.add('shake');
            setTimeout(() => element.classList.remove('shake'), 500);
            alert(error.message);
        } finally {
            element.classList.remove('updating');
        }
    }

    /**
     * Handle edit action
     */
    handleEdit() {
        this.onUpdate(this.todo, true); // true indicates edit mode
    }

    /**
     * Handle delete action
     */
    async handleDelete(element) {
        // Show custom confirmation modal
        const confirmed = await this.showConfirmModal();

        if (!confirmed) {
            return;
        }

        try {
            element.classList.add('deleting');

            await todoApi.deleteTodo(this.todo.id);

            // Wait for animation to complete before removing
            setTimeout(() => {
                this.onDelete(this.todo.id);
            }, 300);
        } catch (error) {
            element.classList.remove('deleting');
            element.classList.add('shake');
            setTimeout(() => element.classList.remove('shake'), 500);
            alert(error.message);
        }
    }

    /**
     * Show custom confirmation modal
     * @returns {Promise<boolean>}
     */
    showConfirmModal() {
        return new Promise((resolve) => {
            const modal = document.getElementById('confirm-modal');
            const confirmBtn = document.getElementById('modal-confirm');
            const cancelBtn = document.getElementById('modal-cancel');

            // Show modal
            modal.style.display = 'flex';

            // Handle confirm
            const handleConfirm = () => {
                cleanup();
                resolve(true);
            };

            // Handle cancel
            const handleCancel = () => {
                cleanup();
                resolve(false);
            };

            // Handle backdrop click
            const handleBackdrop = (e) => {
                if (e.target === modal) {
                    cleanup();
                    resolve(false);
                }
            };

            // Handle escape key
            const handleEscape = (e) => {
                if (e.key === 'Escape') {
                    cleanup();
                    resolve(false);
                }
            };

            // Cleanup function
            const cleanup = () => {
                modal.style.display = 'none';
                confirmBtn.removeEventListener('click', handleConfirm);
                cancelBtn.removeEventListener('click', handleCancel);
                modal.removeEventListener('click', handleBackdrop);
                document.removeEventListener('keydown', handleEscape);
            };

            // Attach event listeners
            confirmBtn.addEventListener('click', handleConfirm);
            cancelBtn.addEventListener('click', handleCancel);
            modal.addEventListener('click', handleBackdrop);
            document.addEventListener('keydown', handleEscape);
        });
    }
}
