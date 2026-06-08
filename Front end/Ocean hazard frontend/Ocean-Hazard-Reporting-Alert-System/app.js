// SIMPLE APP.JS
console.log('App.js loaded');

class INCOISDashboard {
    constructor() {
        console.log('Dashboard instance created');
    }
}

// Initialize when dashboard loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded');
    
    // Check if we're on dashboard page
    const dashboard = document.getElementById('dashboard');
    if (dashboard && dashboard.style.display === 'flex') {
        console.log('Dashboard is visible, initializing...');
        // Initialize modules
        if (window.IncidentManager && IncidentManager.init) {
            IncidentManager.init();
        }
    }
});

window.App = new INCOISDashboard();