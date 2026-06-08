// Incident Queue Management Module

class IncidentManager {
    static selectedIncidentId = null;
    static incidents = [];
    static currentFilter = {
        priority: 'all',
        status: 'all',
        search: ''
    };
    
    static init() {
        this.renderIncidentList();
        this.updateQueueStats();
        this.setupEventListeners();
        console.log('IncidentManager initialized');
    }
    
    static setupEventListeners() {
        // Filter changes
        document.getElementById('filterPriority')?.addEventListener('change', (e) => {
            this.currentFilter.priority = e.target.value;
            this.filterIncidents();
        });
        
        document.getElementById('filterStatus')?.addEventListener('change', (e) => {
            this.currentFilter.status = e.target.value;
            this.filterIncidents();
        });
        
        // Search input
        document.getElementById('searchIncidents')?.addEventListener('input', (e) => {
            this.currentFilter.search = e.target.value;
            this.filterIncidents();
        });
    }
    
    static renderIncidentList() {
        const incidentList = document.getElementById('incidentList');
        if (!incidentList) {
            console.log('incidentList element not found yet');
            return;
        }
        
        const filteredIncidents = this.getFilteredIncidents();
        
        if (filteredIncidents.length === 0) {
            incidentList.innerHTML = `
                <div class="no-incidents">
                    <i class="fas fa-inbox"></i>
                    <h3>No Incidents Found</h3>
                    <p>No incidents match your current filters</p>
                </div>
            `;
            return;
        }
        
        incidentList.innerHTML = '';
        
        filteredIncidents.forEach(incident => {
            const incidentCard = this.createIncidentCard(incident);
            incidentList.appendChild(incidentCard);
        });
        
        this.updateQueueCount();
    }
    
    static createIncidentCard(incident) {
        const card = document.createElement('div');
        card.className = `incident-card ${incident.status} ${incident.priority}`;
        if (this.selectedIncidentId === incident.id) {
            card.classList.add('selected');
        }
        card.dataset.id = incident.id;
        
        const time = new Date(incident.timestamp);
        const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        card.innerHTML = `
            <div class="incident-header">
                <div>
                    <span class="hazard-type">${incident.type}</span>
                    <span class="priority-tag priority-${incident.priority}">
                        ${incident.priority.toUpperCase()}
                    </span>
                </div>
                <span class="confidence-badge ${this.getConfidenceClass(incident.confidence)}">
                    ${incident.confidence}% AI
                </span>
            </div>
            
            <div class="incident-meta">
                <i class="fas fa-map-marker-alt"></i>
                <span>${incident.location}</span>
            </div>
            
            <div class="incident-meta">
                <i class="fas fa-user-circle"></i>
                <span>${incident.reporter}</span>
                <span class="status-badge status-${incident.status}">
                    ${incident.status.toUpperCase()}
                </span>
            </div>
            
            <div class="incident-time">
                <i class="far fa-clock"></i>
                <span>Reported at ${timeStr}</span>
            </div>
        `;
        
        // Add click handler
        card.addEventListener('click', () => {
            this.selectIncident(incident.id);
        });
        
        return card;
    }
    
    static getConfidenceClass(confidence) {
        if (confidence >= 80) return 'confidence-high';
        if (confidence >= 60) return 'confidence-medium';
        return 'confidence-low';
    }
    
    static getFilteredIncidents() {
        let incidents = this.incidents;
        
        // Apply filters
        if (this.currentFilter.priority !== 'all') {
            incidents = incidents.filter(i => i.priority === this.currentFilter.priority);
        }
        
        if (this.currentFilter.status !== 'all') {
            incidents = incidents.filter(i => i.status === this.currentFilter.status);
        }
        
        if (this.currentFilter.search) {
            const searchTerm = this.currentFilter.search.toLowerCase();
            incidents = incidents.filter(i => 
                i.type.toLowerCase().includes(searchTerm) ||
                i.location.toLowerCase().includes(searchTerm)
            );
        }
        
        // Sort by priority and recency
        incidents.sort((a, b) => {
            const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            }
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        return incidents;
    }
    
    static selectIncident(incidentId) {
        this.selectedIncidentId = incidentId;
        
        // Update UI
        document.querySelectorAll('.incident-card').forEach(card => {
            card.classList.remove('selected');
            if (parseInt(card.dataset.id) === incidentId) {
                card.classList.add('selected');
            }
        });
        
        // Load incident details (simplified for now)
        const incident = DataManager.getIncidentById(incidentId);
        if (incident) {
            console.log('Selected incident:', incident);
        }
    }
    
    static filterIncidents() {
        this.renderIncidentList();
    }
    
    static searchIncidents(searchTerm) {
        this.currentFilter.search = searchTerm;
        this.filterIncidents();
    }
    
    static refreshQueue() {
        const refreshBtn = document.querySelector('.btn-refresh');
        if (refreshBtn) {
            refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            refreshBtn.disabled = true;
        }
        
        // Simulate refresh
        setTimeout(() => {
            DataManager.refreshData().then(updates => {
                if (updates.newIncidents > 0) {
                    updates.incidents.forEach(incident => {
                        DataManager.incidents.unshift(incident);
                    });
                    
                    this.renderIncidentList();
                    this.updateQueueStats();
                    
                    toastr.info(`Refreshed: ${updates.newIncidents} new incident(s)`);
                } else {
                    toastr.info('No new incidents');
                }
                
                // Reset button
                if (refreshBtn) {
                    refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i>';
                    refreshBtn.disabled = false;
                }
            });
        }, 1000);
    }
    
    static updateQueueStats() {
        const pending = this.incidents.filter(i => i.status === 'pending').length;
        const verifying = this.incidents.filter(i => i.status === 'verifying').length;
        const verified = this.incidents.filter(i => i.status === 'verified').length;
        const total = this.incidents.length;
        
        document.getElementById('pendingCount').textContent = pending;
        document.getElementById('verifyingCount').textContent = verifying;
        document.getElementById('verifiedCount').textContent = verified;
        document.getElementById('totalReportsCount').textContent = total;
        
        // Update header
        document.getElementById('activeHazardsCount').textContent = verified;
    }
    
    static updateQueueCount() {
        const count = this.getFilteredIncidents().length;
        document.getElementById('queueCount').textContent = count;
    }
    
    static addNewIncidents(newIncidents) {
        newIncidents.forEach(incident => {
            DataManager.incidents.unshift(incident);
        });
        
        this.renderIncidentList();
        this.updateQueueStats();
    }
}

// Make it globally available
window.IncidentManager = IncidentManager;