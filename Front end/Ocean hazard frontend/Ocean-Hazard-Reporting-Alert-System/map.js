// Map Management Module

class MapManager {
    static map = null;
    static markers = new Map();
    static heatmapLayer = null;
    static currentView = 'all';
    static activeLayers = {
        citizen: true,
        social: true,
        satellite: false,
        verified: true,
        unverified: true
    };
    
    static init() {
        if (!this.map) {
            this.createMap();
            this.addBaseLayers();
            this.addIncidentMarkers();
            this.addHeatmapLayer();
            this.setupMapControls();
            App.state.mapInitialized = true;
        }
    }
    
    static createMap() {
        this.map = L.map('map', {
            center: CONFIG.MAP.DEFAULT_CENTER,
            zoom: CONFIG.MAP.DEFAULT_ZOOM,
            minZoom: CONFIG.MAP.MIN_ZOOM,
            maxZoom: CONFIG.MAP.MAX_ZOOM,
            zoomControl: false
        });
        
        // Add zoom control
        L.control.zoom({ position: 'topright' }).addTo(this.map);
        
        // Add scale
        L.control.scale({ imperial: false }).addTo(this.map);
    }
    
    static addBaseLayers() {
        // Street layer
        this.streetLayer = L.tileLayer(CONFIG.MAP.TILE_LAYERS.STREET, {
            attribution: '© OpenStreetMap contributors',
            maxZoom: CONFIG.MAP.MAX_ZOOM
        }).addTo(this.map);
        
        // Satellite layer
        this.satelliteLayer = L.tileLayer(CONFIG.MAP.TILE_LAYERS.SATELLITE, {
            attribution: '© Esri',
            maxZoom: CONFIG.MAP.MAX_ZOOM
        });
        
        // Layer control
        this.baseLayers = {
            "Street Map": this.streetLayer,
            "Satellite Imagery": this.satelliteLayer
        };
        
        L.control.layers(this.baseLayers).addTo(this.map);
    }
    
    static addIncidentMarkers() {
        DataManager.incidents.forEach(incident => {
            this.addMarker(incident);
        });
    }
    
    static addMarker(incident) {
        if (this.markers.has(incident.id)) {
            this.removeMarker(incident.id);
        }
        
        const markerColor = this.getMarkerColor(incident);
        const marker = L.circleMarker(incident.coordinates, {
            radius: this.getMarkerRadius(incident),
            fillColor: markerColor,
            color: '#ffffff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(this.map);
        
        // Create popup content
        const popupContent = this.createPopupContent(incident);
        marker.bindPopup(popupContent);
        
        // Add click handler
        marker.on('click', () => {
            IncidentManager.selectIncident(incident.id);
        });
        
        // Store marker
        this.markers.set(incident.id, marker);
        
        // Add to appropriate layer group
        this.updateMarkerVisibility(incident.id);
    }
    
    static getMarkerColor(incident) {
        if (incident.status === 'verified') {
            return CONFIG.MAP.MARKER_COLORS.VERIFIED;
        } else if (incident.priority === 'critical') {
            return CONFIG.MAP.MARKER_COLORS.CRITICAL;
        } else {
            return CONFIG.MAP.MARKER_COLORS.UNVERIFIED;
        }
    }
    
    static getMarkerRadius(incident) {
        if (incident.priority === 'critical') return 12;
        if (incident.priority === 'high') return 10;
        if (incident.priority === 'medium') return 8;
        return 6;
    }
    
    static createPopupContent(incident) {
        return `
            <div class="map-popup">
                <div class="popup-header ${incident.priority}">
                    <h4>${incident.type}</h4>
                    <span class="confidence-badge ${incident.confidence > 80 ? 'high' : incident.confidence > 60 ? 'medium' : 'low'}">
                        ${incident.confidence}%
                    </span>
                </div>
                <div class="popup-content">
                    <p><i class="fas fa-map-marker-alt"></i> ${incident.location}</p>
                    <p><i class="fas fa-clock"></i> ${new Date(incident.timestamp).toLocaleTimeString()}</p>
                    <p><i class="fas fa-flag"></i> ${incident.status.toUpperCase()}</p>
                </div>
                <div class="popup-actions">
                    <button onclick="IncidentManager.selectIncident(${incident.id})" 
                            class="btn-popup">
                        <i class="fas fa-search"></i> Verify
                    </button>
                    <button onclick="MapManager.zoomToIncident(${incident.id})" 
                            class="btn-popup">
                        <i class="fas fa-crosshairs"></i> Focus
                    </button>
                </div>
            </div>
        `;
    }
    
    static updateMarkerVisibility(incidentId) {
        const marker = this.markers.get(incidentId);
        if (!marker) return;
        
        const incident = DataManager.getIncidentById(incidentId);
        if (!incident) return;
        
        let shouldShow = true;
        
        if (this.currentView === 'verified' && incident.status !== 'verified') {
            shouldShow = false;
        }
        
        if (!this.activeLayers.citizen && incident.reporter.includes('Citizen')) {
            shouldShow = false;
        }
        
        if (shouldShow) {
            this.map.addLayer(marker);
        } else {
            this.map.removeLayer(marker);
        }
    }
    
    static addHeatmapLayer() {
        this.heatmapLayer = L.layerGroup().addTo(this.map);
        this.updateHeatmap();
    }
    
    static updateHeatmap() {
        if (!this.heatmapLayer) return;
        
        this.heatmapLayer.clearLayers();
        
        if (this.currentView === 'heatmap') {
            const heatmapData = DataManager.incidents.map(incident => ({
                lat: incident.coordinates[0],
                lng: incident.coordinates[1],
                intensity: incident.confidence / 100
            }));
            
            heatmapData.forEach(point => {
                L.circle([point.lat, point.lng], {
                    radius: point.intensity * 50000,
                    fillColor: '#ff0000',
                    color: '#ff0000',
                    weight: 1,
                    opacity: 0.3,
                    fillOpacity: 0.1
                }).addTo(this.heatmapLayer);
            });
        }
    }
    
    static setupMapControls() {
        // Handle view changes
        document.querySelectorAll('.map-control-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                document.querySelectorAll('.map-control-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.currentTarget.classList.add('active');
            });
        });
        
        // Handle layer toggles
        document.querySelectorAll('.toggle-switch input').forEach(toggle => {
            toggle.addEventListener('change', (e) => {
                const layer = e.target.parentElement.querySelector('.toggle-label').textContent;
                this.handleLayerToggle(layer, e.target.checked);
            });
        });
    }
    
    static setMapView(view) {
        this.currentView = view;
        
        // Update all markers visibility
        this.markers.forEach((marker, id) => {
            this.updateMarkerVisibility(id);
        });
        
        // Update heatmap
        this.updateHeatmap();
        
        // Update UI
        if (view === 'heatmap') {
            this.map.addLayer(this.heatmapLayer);
        } else {
            this.map.removeLayer(this.heatmapLayer);
        }
    }
    
    static toggleLayer(layerType) {
        switch(layerType) {
            case 'citizen':
                this.activeLayers.citizen = !this.activeLayers.citizen;
                break;
            case 'social':
                this.activeLayers.social = !this.activeLayers.social;
                break;
            case 'satellite':
                this.activeLayers.satellite = !this.activeLayers.satellite;
                if (this.activeLayers.satellite) {
                    this.map.removeLayer(this.streetLayer);
                    this.map.addLayer(this.satelliteLayer);
                } else {
                    this.map.removeLayer(this.satelliteLayer);
                    this.map.addLayer(this.streetLayer);
                }
                break;
        }
        
        // Update markers
        this.markers.forEach((marker, id) => {
            this.updateMarkerVisibility(id);
        });
    }
    
    static zoomToIncident(incidentId) {
        const incident = DataManager.getIncidentById(incidentId);
        if (incident && this.map) {
            this.map.setView(incident.coordinates, 10);
            const marker = this.markers.get(incidentId);
            if (marker) {
                marker.openPopup();
            }
        }
    }
    
    static zoomToIndia() {
        this.map.setView(CONFIG.MAP.DEFAULT_CENTER, CONFIG.MAP.DEFAULT_ZOOM);
    }
    
    static zoomToHotspots() {
        // Find area with most incidents
        const incidentsByRegion = {};
        DataManager.incidents.forEach(incident => {
            const region = incident.location.split(',')[0];
            incidentsByRegion[region] = (incidentsByRegion[region] || 0) + 1;
        });
        
        let maxRegion = null;
        let maxCount = 0;
        
        for (const [region, count] of Object.entries(incidentsByRegion)) {
            if (count > maxCount) {
                maxCount = count;
                maxRegion = region;
            }
        }
        
        if (maxRegion) {
            const incident = DataManager.incidents.find(i => i.location.includes(maxRegion));
            if (incident) {
                this.map.setView(incident.coordinates, 8);
            }
        }
    }
    
    static clearSelections() {
        this.markers.forEach(marker => {
            marker.closePopup();
        });
        
        IncidentManager.clearSelection();
    }
    
    static invalidateSize() {
        if (this.map) {
            setTimeout(() => {
                this.map.invalidateSize();
            }, 100);
        }
    }
    
    static removeMarker(incidentId) {
        const marker = this.markers.get(incidentId);
        if (marker) {
            this.map.removeLayer(marker);
            this.markers.delete(incidentId);
        }
    }
    
    static updateMarkers() {
        // Clear existing markers
        this.markers.forEach((marker, id) => {
            this.map.removeLayer(marker);
        });
        this.markers.clear();
        
        // Add new markers
        this.addIncidentMarkers();
    }
    
    static getCurrentView() {
        return {
            view: this.currentView,
            layers: { ...this.activeLayers },
            center: this.map.getCenter(),
            zoom: this.map.getZoom()
        };
    }
    
    static restoreView(savedView) {
        if (savedView) {
            if (savedView.center && savedView.zoom) {
                this.map.setView(savedView.center, savedView.zoom);
            }
            if (savedView.view) {
                this.setMapView(savedView.view);
            }
        }
    }
}