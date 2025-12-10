import axiosClient from '../api/axiosClient';

const authService = {
    /**
     * Register a new user
     * @param {Object} userData - User registration data
     * @param {string} userData.name - User's full name
     * @param {string} userData.email - User's email
     * @param {string} userData.password - User's password
     * @param {string} userData.password_confirmation - Password confirmation
     * @returns {Promise<Object>} Response data
     */
    async register(userData) {
        try {
            const response = await axiosClient.post('/register', userData);
            if (response.data.token) {
                localStorage.setItem('access_token', response.data.token);
            }
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Login user
     * @param {Object} credentials - User credentials
     * @param {string} credentials.email - User's email
     * @param {string} credentials.password - User's password
     * @returns {Promise<Object>} Response data
     */
    async login(credentials) {
        try {
            const response = await axiosClient.post('/login', credentials);
            if (response.data.token) {
                localStorage.setItem('access_token', response.data.token);
            }
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Logout user
     * @returns {Promise<Object>} Response data
     */
    async logout() {
        try {
            const response = await axiosClient.post('/logout');
            localStorage.removeItem('access_token');
            return response.data;
        } catch (error) {
            localStorage.removeItem('access_token');
            throw this.handleError(error);
        }
    },

    /**
     * Get current authenticated user
     * @returns {Promise<Object>} User data
     */
    async getCurrentUser() {
        try {
            const response = await axiosClient.get('/user');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Check if user is authenticated
     * @returns {boolean} True if user is authenticated
     */
    isAuthenticated() {
        return !!localStorage.getItem('access_token');
    },

    /**
     * Get auth token
     * @returns {string|null} Auth token or null if not found
     */
    getAuthToken() {
        return localStorage.getItem('access_token');
    },

    /**
     * Handle API errors
     * @private
     * @param {Error} error - Error object
     * @throws {Error} Formatted error
     */
    handleError(error) {
        let errorMessage = 'An error occurred';
        
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            const { data, status } = error.response;
            
            if (data?.errors) {
                // Handle validation errors
                errorMessage = Object.values(data.errors)
                    .flat()
                    .join('\n');
            } else if (data?.message) {
                errorMessage = data.message;
            } else if (status === 401) {
                errorMessage = 'Your session has expired. Please log in again.';
            } else if (status === 403) {
                errorMessage = 'You do not have permission to perform this action.';
            } else if (status === 404) {
                errorMessage = 'The requested resource was not found.';
            } else if (status >= 500) {
                errorMessage = 'A server error occurred. Please try again later.';
            }
        } else if (error.request) {
            // The request was made but no response was received
            errorMessage = 'No response from server. Please check your connection.';
        }
        
        const errorWithMessage = new Error(errorMessage);
        errorWithMessage.status = error.response?.status;
        throw errorWithMessage;
    }
};

export default authService;