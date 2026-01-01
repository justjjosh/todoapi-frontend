/**
 * TodoForm Component
 * Handles creating and editing todos
 */

export class TodoForm {
    constructor(formElement, onSubmit) {
        this.form = formElement;
        this.onSubmit = onSubmit;
        this.isEditMode = false;
        this.editingTodoId = null;

        this.titleInput = this.form.querySelector('#todo-title');
        this.descriptionInput = this.form.querySelector('#todo-description');
        this.submitBtn = this.form.querySelector('#submit-btn');
        this.submitText = this.form.querySelector('#submit-text');
        this.cancelBtn = this.form.querySelector('#cancel-btn');

        this.attachEventListeners();
    }

    /**
     * Attach form event listeners
     */
    attachEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.cancelBtn.addEventListener('click', () => this.resetForm());
    }

    /**
     * Handle form submission
     */
    async handleSubmit(e) {
        e.preventDefault();

        const title = this.titleInput.value.trim();
        const description = this.descriptionInput.value.trim();

        if (!title) {
            this.titleInput.focus();
            this.titleInput.classList.add('shake');
            setTimeout(() => this.titleInput.classList.remove('shake'), 500);
            return;
        }

        const todoData = {
            title,
            description,
        };

        // Disable form during submission
        this.setLoading(true);

        try {
            await this.onSubmit(todoData, this.isEditMode, this.editingTodoId);
            this.resetForm();
        } catch (error) {
            this.form.classList.add('shake');
            setTimeout(() => this.form.classList.remove('shake'), 500);
            alert(error.message);
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * Set form loading state
     */
    setLoading(isLoading) {
        this.submitBtn.disabled = isLoading;

        if (isLoading) {
            this.submitBtn.classList.add('pulse');
            this.submitText.textContent = this.isEditMode ? 'Updating...' : 'Adding...';
        } else {
            this.submitBtn.classList.remove('pulse');
            this.submitText.textContent = this.isEditMode ? 'Update Task' : 'Add Task';
        }
    }

    /**
     * Set form to edit mode
     */
    setEditMode(todo) {
        this.isEditMode = true;
        this.editingTodoId = todo.id;

        this.titleInput.value = todo.title;
        this.descriptionInput.value = todo.description || '';

        this.submitText.textContent = 'Update Task';
        this.cancelBtn.style.display = 'block';

        this.titleInput.focus();
        this.titleInput.select();
    }

    /**
     * Reset form to create mode
     */
    resetForm() {
        this.isEditMode = false;
        this.editingTodoId = null;

        this.form.reset();
        this.submitText.textContent = 'Add Task';
        this.cancelBtn.style.display = 'none';

        this.titleInput.focus();
    }
}
