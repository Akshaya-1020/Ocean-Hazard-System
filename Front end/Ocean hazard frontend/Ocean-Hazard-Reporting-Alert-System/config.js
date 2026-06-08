// Configuration for INCOIS Dashboard

const CONFIG = {
    // System Configuration
    SYSTEM_NAME: "INCOIS Officer Command Dashboard",
    VERSION: "2.1.0",
    
    // Map Configuration
    MAP: {
        DEFAULT_CENTER: [20.5937, 78.9629], // Center of India
        DEFAULT_ZOOM: 5,
        MAX_ZOOM: 18,
        MIN_ZOOM: 3,
        
        // Tile Layers
        TILE_LAYERS: {
            STREET: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            SATELLITE: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        },
        
        // Marker Colors
        MARKER_COLORS: {
            UNVERIFIED: '#f1c40f',
            VERIFIED: '#27ae60',
            CRITICAL: '#c0392b',
            SOCIAL: '#9b59b6'
        }
    },
    
    // Incident Configuration
    INCIDENTS: {
        TYPES: [
            "High Waves",
            "Tsunami Alert",
            "Storm Surge",
            "Coastal Flooding",
            "Oil Spill",
            "Rip Current",
            "Cyclone Warning",
            "Marine Heatwave",
            "Harmful Algal Bloom",
            "Ship Distress"
        ],
        
        PRIORITIES: {
            CRITICAL: { value: 4, color: '#c0392b', label: 'Critical' },
            HIGH: { value: 3, color: '#e74c3c', label: 'High' },
            MEDIUM: { value: 2, color: '#f39c12', label: 'Medium' },
            LOW: { value: 1, color: '#3498db', label: 'Low' }
        },
        
        STATUSES: {
            PENDING: { value: 'pending', color: '#f1c40f', label: 'Pending' },
            VERIFYING: { value: 'verifying', color: '#3498db', label: 'Verifying' },
            VERIFIED: { value: 'verified', color: '#27ae60', label: 'Verified' },
            DISMISSED: { value: 'dismissed', color: '#95a5a6', label: 'Dismissed' }
        }
    },
    
    // AI Configuration
    AI: {
        CONFIDENCE_THRESHOLDS: {
            HIGH: 80,
            MEDIUM: 60,
            LOW: 40
        }
    },
    
    // Alert Configuration
    ALERTS: {
        CHANNELS: ['SMS', 'WhatsApp', 'Push Notification', 'Email', 'Media Broadcast']
    },
    
    // Refresh Intervals (in milliseconds)
    REFRESH_INTERVALS: {
        INCIDENTS: 30000,
        MAP: 15000,
        STATS: 60000,
        SOCIAL_FEED: 20000
    }
};

// Export for browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}