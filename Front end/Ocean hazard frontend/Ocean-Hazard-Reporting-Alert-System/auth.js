// Authentication Module for INCOIS Dashboard

class Auth {
    static currentOfficer = null;
    
    static init() {
        // Check for existing session
        this.checkExistingSession();
        
        // Initialize event listeners
        document.getElementById('loginBtn').addEventListener('click', () => this.login());
        
        // Enter key support for login
        document.getElementById('password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
        
        console.log('Auth initialized');
    }
    
    static login() {
        const officerId = document.getElementById('officerId').value.trim();
        const password = document.getElementById('password').value;
        const department = document.getElementById('department').value;
        
        // Validation
        if (!officerId) {
            toastr.error('Please enter Officer ID');
            return false;
        }
        
        if (!password) {
            toastr.error('Please enter password');
            return false;
        }
        
        if (!department) {
            toastr.error('Please select department');
            return false;
        }
        
        // Show loading state
        const loginBtn = document.getElementById('loginBtn');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
        loginBtn.disabled = true;
        
        // Simulate API call with delay
        setTimeout(() => {
            // Mock authentication - accept any for demo
            const isAuthenticated = true;
            
            if (isAuthenticated) {
                // Create session object
                const officer = {
                    id: officerId,
                    name: this.getOfficerName(officerId),
                    department: department,
                    role: this.getOfficerRole(officerId),
                    loginTime: new Date().toISOString()
                };
                
                // Store session
                this.setSession(officer);
                this.currentOfficer = officer;
                
                // Success
                toastr.success(`Welcome, Officer ${this.getOfficerName(officerId)}!`);
                
                // Show dashboard
                this.showDashboard();
                
                // Initialize dashboard
                this.initializeDashboard();
                
            } else {
                toastr.error('Authentication failed');
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
            }
        }, 1000);
        
        return true;
    }
    
    static getOfficerName(officerId) {
        const officerNames = {
            'demo': 'Demo Officer',
            'admin': 'Administrator',
            'INCOIS001': 'Dr. Rajesh Kumar',
            'INCOIS002': 'Col. Arjun Sharma',
            'INCOIS003': 'Dr. Priya Patel'
        };
        
        return officerNames[officerId] || `Officer ${officerId}`;
    }
    
    static getOfficerRole(officerId) {
        if (officerId === 'admin') return 'ADMIN';
        if (officerId.includes('INCOIS')) return 'VERIFIER';
        return 'MONITOR';
    }
    
    static setSession(officer) {
        const session = {
            authenticated: true,
            officer: officer,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('incois_session', JSON.stringify(session));
    }
    
    static getSession() {
        const sessionStr = localStorage.getItem('incois_session');
        if (!sessionStr) return null;
        
        try {
            return JSON.parse(sessionStr);
        } catch (e) {
            return null;
        }
    }
    
    static checkExistingSession() {
        const session = this.getSession();
        
        if (session && session.authenticated) {
            this.currentOfficer = session.officer;
            this.showDashboard();
            
            setTimeout(() => {
                this.initializeDashboard();
            }, 100);
        }
    }
    
    static showDashboard() {
        console.log('Showing dashboard...');
        
        const loginScreen = document.getElementById('loginScreen');
        const dashboard = document.getElementById('dashboard');
        
        if (!loginScreen || !dashboard) {
            console.error('Dashboard elements not found');
            return;
        }
        
        // Hide login screen
        loginScreen.style.display = 'none';
        
        // Show dashboard
        dashboard.style.display = 'flex';
        
        // Update officer info in header
        if (this.currentOfficer) {
            document.getElementById('currentOfficerName').textContent = 
                this.currentOfficer.name || 'Officer';
            document.getElementById('currentOfficerDept').textContent = 
                this.currentOfficer.department || 'INCOIS';
        }
        
        console.log('Dashboard displayed successfully');
    }
    
    static initializeDashboard() {
        console.log('Initializing dashboard...');
        
        // Load initial data
        DataManager.loadInitialData().then(data => {
            // Update incident list
            IncidentManager.incidents = data.incidents || [];
            IncidentManager.renderIncidentList();
            IncidentManager.updateQueueStats();
            
            // Initialize map
            MapManager.init();
            
            // Update stats
            this.updateDashboardStats(data.stats);
            
            // Start auto-refresh
            this.startAutoRefresh();
            
            console.log('Dashboard initialized successfully');
        }).catch(error => {
            console.error('Error loading data:', error);
            toastr.error('Error loading dashboard data');
        });
    }
    
    static updateDashboardStats(stats) {
        if (!stats) return;
        
        // Update header counters
        if (stats.alertsSent !== undefined) {
            document.getElementById('totalAlertsSent').textContent = stats.alertsSent;
        }
        
        if (stats.verifiedHazards !== undefined) {
            document.getElementById('activeHazardsCount').textContent = stats.verifiedHazards;
        }
        
        // Update footer stats
        if (stats.totalReports !== undefined) {
            document.getElementById('totalReportsCount').textContent = stats.totalReports;
        }
        
        if (stats.avgResponseTime !== undefined) {
            document.getElementById('avgResponseTime').textContent = 
                `${stats.avgResponseTime} min`;
        }
    }
    
    static startAutoRefresh() {
        // Auto-refresh incidents every 30 seconds
        setInterval(() => {
            DataManager.refreshData().then(updates => {
                if (updates.newIncidents > 0) {
                    IncidentManager.addNewIncidents(updates.incidents);
                    toastr.info(`${updates.newIncidents} new incident(s) received`);
                }
            });
        }, 30000);
    }
    
    static logout() {
        if (!confirm('Are you sure you want to logout?')) {
            return;
        }
        
        // Clear session
        this.clearSession();
        
        // Show login screen
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('loginScreen').style.display = 'flex';
        
        // Reset form
        document.getElementById('officerId').value = '';
        document.getElementById('password').value = '';
        document.getElementById('department').selectedIndex = 0;
        
        toastr.info('Logged out successfully');
    }
    
    static clearSession() {
        localStorage.removeItem('incois_session');
        this.currentOfficer = null;
    }
    
    static isAuthenticated() {
        return this.currentOfficer !== null;
    }
    
    static getCurrentOfficer() {
        return this.currentOfficer;
    }
}

// Initialize authentication when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    Auth.init();
});