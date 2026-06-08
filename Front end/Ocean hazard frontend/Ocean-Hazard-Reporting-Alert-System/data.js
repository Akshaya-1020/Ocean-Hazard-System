// Data Management Module

class DataManager {
    static incidents = [];
    
    static async loadInitialData() {
        try {
            // Load incidents
            this.incidents = await this.fetchIncidents();
            
            // Load system stats
            const stats = await this.fetchSystemStats();
            
            return {
                incidents: this.incidents,
                stats: stats
            };
        } catch (error) {
            console.error('Error loading initial data:', error);
            return this.getMockData();
        }
    }
    
    static async fetchIncidents() {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(this.generateSampleIncidents());
            }, 500);
        });
    }
    
    static async fetchSystemStats() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    totalReports: 1247,
                    verifiedHazards: 89,
                    alertsSent: 245,
                    avgResponseTime: 8.5,
                    activeOfficers: 12,
                    systemUptime: '99.8%'
                });
            }, 300);
        });
    }
    
    static async refreshData() {
        try {
            const newIncidents = await this.fetchNewIncidents();
            
            return {
                newIncidents: newIncidents.length,
                incidents: newIncidents
            };
        } catch (error) {
            console.error('Error refreshing data:', error);
            return { newIncidents: 0, incidents: [] };
        }
    }
    
    static async fetchNewIncidents() {
        // Simulate new data
        return new Promise((resolve) => {
            setTimeout(() => {
                if (Math.random() > 0.5) {
                    resolve([this.generateRandomIncident()]);
                } else {
                    resolve([]);
                }
            }, 200);
        });
    }
    
    static generateSampleIncidents() {
        return [
            {
                id: 1,
                type: "High Waves",
                location: "Chennai Coast, Tamil Nadu",
                coordinates: [13.0827, 80.2707],
                confidence: 92,
                status: "pending",
                timestamp: new Date().toISOString(),
                reporter: "Coastal Camera #CT001",
                priority: "high"
            },
            {
                id: 2,
                type: "Tsunami Alert",
                location: "Andaman & Nicobar Islands",
                coordinates: [11.7401, 92.6586],
                confidence: 78,
                status: "pending",
                timestamp: new Date().toISOString(),
                reporter: "Seismic Sensor #SS045",
                priority: "critical"
            },
            {
                id: 3,
                type: "Oil Spill",
                location: "Goa Coast",
                coordinates: [15.2993, 74.1240],
                confidence: 95,
                status: "pending",
                timestamp: new Date().toISOString(),
                reporter: "Fisherman Community Report",
                priority: "high"
            }
        ];
    }
    
    static generateRandomIncident() {
        const types = CONFIG.INCIDENTS.TYPES;
        const locations = [
            { name: "Kerala Coast", coords: [10.8505, 76.2711] },
            { name: "Lakshadweep", coords: [10.5667, 72.6417] },
            { name: "Visakhapatnam", coords: [17.6868, 83.2185] }
        ];
        
        const location = locations[Math.floor(Math.random() * locations.length)];
        const type = types[Math.floor(Math.random() * types.length)];
        const confidence = Math.floor(Math.random() * 40) + 50;
        const priority = confidence > 80 ? 'high' : confidence > 60 ? 'medium' : 'low';
        
        return {
            id: Date.now(),
            type: type,
            location: location.name,
            coordinates: location.coords,
            confidence: confidence,
            status: 'pending',
            timestamp: new Date().toISOString(),
            reporter: ['Coastal Sensor', 'Citizen Report', 'Satellite Detection'][Math.floor(Math.random() * 3)],
            priority: priority
        };
    }
    
    static getIncidentById(id) {
        return this.incidents.find(incident => incident.id === id);
    }
    
    static updateIncidentStatus(id, status) {
        const incident = this.incidents.find(i => i.id === id);
        if (incident) {
            incident.status = status;
            return true;
        }
        return false;
    }
    
    static getMockData() {
        return {
            incidents: this.generateSampleIncidents(),
            stats: {
                totalReports: 1247,
                verifiedHazards: 89,
                alertsSent: 245,
                avgResponseTime: 8.5,
                activeOfficers: 12
            }
        };
    }
}

// Make it globally available
window.DataManager = DataManager;