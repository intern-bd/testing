/**
 * Main module entry point
 * Imports and initializes all application modules
 */

import apiClient from './api-client.js';
import * as admissions from './admissions.js';
import * as dashboard from './dashboard.js';
import * as notice from './notice.js';

// Make modules available globally for template usage
window.apiClient = apiClient;
window.admissions = admissions;
window.dashboard = dashboard;
window.notice = notice;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('School Management System modules loaded');

    // Initialize any global functionality here
    if (window.utils) {
        console.log('Utils available globally');
    }

    // Verify modules are loaded correctly
    console.log('Available modules:', {
        apiClient: !!window.apiClient,
        admissions: !!window.admissions,
        dashboard: !!window.dashboard,
        notice: !!window.notice,
        utils: !!window.utils
    });
});
