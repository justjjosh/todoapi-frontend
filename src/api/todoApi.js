/**
 * Todo API Service
 * Handles all communication with the FastAPI backend
 */

const API_BASE_URL = 'http://16.171.206.53:8001';

class TodoAPI {
    /**
     * Fetch all todos with optional pagination
     * @param {number} skip - Number of items to skip
     * @param {number} limit - Maximum number of items to return
     * @returns {Promise<Array>} Array of todo objects
     */
    async fetchTodos(skip = 0, limit = 100) {
        try {
            const response = await fetch(`${API_BASE_URL}/todos/?skip=${skip}&limit=${limit}`);

            if (!response.ok) {
                throw new Error(`Failed to fetch todos: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching todos:', error);
            throw new Error('Unable to load tasks. Please check your connection.');
        }
    }

    /**
     * Fetch a specific todo by ID
     * @param {number} id - Todo ID
     * @returns {Promise<Object>} Todo object
     */
    async fetchTodoById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/todos/${id}`);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Task not found');
                }
                throw new Error(`Failed to fetch todo: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching todo:', error);
            throw error;
        }
    }

    /**
     * Create a new todo
     * @param {Object} data - Todo data
     * @param {string} data.title - Todo title (required)
     * @param {string} data.description - Todo description (optional)
     * @param {boolean} data.completed - Completion status (optional, default: false)
     * @returns {Promise<Object>} Created todo object
     */
    async createTodo(data) {
        try {
            const response = await fetch(`${API_BASE_URL}/todos/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: data.title,
                    description: data.description || '',
                    completed: data.completed || false,
                }),
            });

            if (!response.ok) {
                throw new Error(`Failed to create todo: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating todo:', error);
            throw new Error('Unable to create task. Please try again.');
        }
    }

    /**
     * Update an existing todo
     * @param {number} id - Todo ID
     * @param {Object} data - Partial todo data to update
     * @returns {Promise<Object>} Updated todo object
     */
    async updateTodo(id, data) {
        try {
            const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Task not found');
                }
                throw new Error(`Failed to update todo: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error updating todo:', error);
            throw new Error('Unable to update task. Please try again.');
        }
    }

    /**
     * Delete a todo
     * @param {number} id - Todo ID
     * @returns {Promise<void>}
     */
    async deleteTodo(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Task not found');
                }
                throw new Error(`Failed to delete todo: ${response.statusText}`);
            }

            return;
        } catch (error) {
            console.error('Error deleting todo:', error);
            throw new Error('Unable to delete task. Please try again.');
        }
    }
}

export default new TodoAPI();
