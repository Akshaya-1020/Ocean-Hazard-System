// Initialize the application with enhanced dark ocean satellite map
document.addEventListener('DOMContentLoaded', function() {
    console.log('INCOIS Ocean Hazard Reporting System initialized');
    
    // Set up real-time clock
    updateClock();
    setInterval(updateClock, 1000);
    
    // Initialize all interactive elements
    initializeSystem();
    
    // Add ripple effects to buttons
    addRippleEffects();
    
    // Add hover animations
    addHoverEffects();
    
    // Initialize the dark ocean satellite map
    initializeDarkOceanMap();
    
    // Setup button handlers for new pages
    setupButtonNavigation();
});

// Update real-time clock
function updateClock() {
    const now = new Date();
    
    // Format time
    const timeString = now.toLocaleTimeString('en-IN', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    // Format date
    const dateString = now.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Update display
    document.getElementById('liveTime').textContent = timeString;
    document.getElementById('liveDate').textContent = dateString;
}

// Initialize enhanced dark ocean satellite map
function initializeDarkOceanMap() {
    // Default coordinates (Indian Ocean region)
    const defaultCoords = [20.5937, 78.9629];
    const defaultZoom = 5;
    
    // Create the map
    const map = L.map('roleSectionMap', {
        center: defaultCoords,
        zoom: defaultZoom,
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: true,
        dragging: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        tap: true,
        touchZoom: true,
        fadeAnimation: true,
        zoomAnimation: true
    });
    
    // Add Dark Ocean Satellite Basemap with bathymetry
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 19,
        minZoom: 3,
        subdomains: 'abcd'
    }).addTo(map);
    
    // Add Ocean Overlay for bathymetry effect
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Esri Ocean Basemap',
        maxZoom: 13,
        opacity: 0.3
    }).addTo(map);
    
    // Add Grid Overlay
    addGridOverlay(map);
    
    // Add Data Layers
    const dataLayers = {
        warnings: L.layerGroup(),
        sst: L.layerGroup(),
        incidents: L.layerGroup(),
        currents: L.layerGroup()
    };
    
    // Add sample data layers
    addWarningLayers(dataLayers.warnings);
    addSSTLayer(dataLayers.sst);
    addIncidentLayers(dataLayers.incidents);
    addOceanCurrents(dataLayers.currents);
    
    // Add layer control
    L.control.layers(null, {
        "Warnings": dataLayers.warnings,
        "Sea Surface Temperature": dataLayers.sst,
        "Incident Reports": dataLayers.incidents,
        "Ocean Currents": dataLayers.currents
    }, {
        collapsed: false,
        position: 'topright'
    }).addTo(map);
    
    // Add custom zoom controls
    L.control.zoom({
        position: 'topright'
    }).addTo(map);
    
    // Add scale control
    L.control.scale({
        imperial: false,
        metric: true,
        position: 'bottomleft'
    }).addTo(map);
    
    // Add legend
    addMapLegend(map);
    
    // Get user's location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                
                // Add glowing user location marker
                const userIcon = L.divIcon({
                    className: 'user-location-marker glow-marker',
                    html: `
                        <div class="pulse-marker" style="
                            background: linear-gradient(135deg, #3498db, #2980b9);
                            width: 50px;
                            height: 50px;
                            border-radius: 50%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            border: 3px solid white;
                            box-shadow: 0 0 20px rgba(52, 152, 219, 0.8);
                            animation: pulse 2s infinite;
                        ">
                            <i class="fas fa-user" style="font-size: 22px;"></i>
                        </div>
                    `,
                    iconSize: [50, 50],
                    iconAnchor: [25, 50]
                });
                
                const userMarker = L.marker([userLat, userLng], { icon: userIcon })
                    .addTo(map)
                    .bindPopup(`
                        <div class="user-popup">
                            <strong>📍 Your Current Location</strong><br>
                            Lat: ${userLat.toFixed(6)}<br>
                            Lng: ${userLng.toFixed(6)}
                        </div>
                    `)
                    .openPopup();
                
                // Add glowing circle around user
                L.circle([userLat, userLng], {
                    color: '#3498db',
                    fillColor: '#3498db',
                    fillOpacity: 0.1,
                    weight: 2,
                    radius: 50000,
                    className: 'glow-path'
                }).addTo(map);
                
                // Center map on user location
                map.flyTo([userLat, userLng], 10, {
                    duration: 2
                });
                
                // Store user location globally
                window.userLocation = { lat: userLat, lng: userLng };
            },
            function(error) {
                console.log('Geolocation error:', error);
                // Use default view
                map.setView(defaultCoords, defaultZoom);
            }
        );
    } else {
        map.setView(defaultCoords, defaultZoom);
    }
    
    // Store map reference
    window.mainMap = map;
}

// Add Grid Overlay
function addGridOverlay(map) {
    const gridGroup = L.layerGroup();
    
    // Add grid lines (every 5 degrees)
    for (let lat = -90; lat <= 90; lat += 5) {
        L.polyline([[lat, -180], [lat, 180]], {
            color: 'rgba(52, 152, 219, 0.2)',
            weight: 1,
            opacity: 0.5,
            dashArray: '5, 5'
        }).addTo(gridGroup);
    }
    
    for (let lng = -180; lng <= 180; lng += 5) {
        L.polyline([[-90, lng], [90, lng]], {
            color: 'rgba(52, 152, 219, 0.2)',
            weight: 1,
            opacity: 0.5,
            dashArray: '5, 5'
        }).addTo(gridGroup);
    }
    
    gridGroup.addTo(map);
}

// Add Warning Layers
function addWarningLayers(layerGroup) {
    const warnings = [
        {
            coords: [13.0827, 80.2707],
            type: 'tsunami',
            level: 'high',
            title: 'Tsunami Watch',
            description: 'Possible tsunami generated by earthquake',
            radius: 100000
        },
        {
            coords: [19.0760, 72.8777],
            type: 'cyclone',
            level: 'critical',
            title: 'Cyclone Warning',
            description: 'Cyclone approaching west coast',
            radius: 150000
        },
        {
            coords: [15.9129, 80.4678],
            type: 'storm',
            level: 'medium',
            title: 'Storm Surge Alert',
            description: 'Storm surge expected',
            radius: 80000
        }
    ];
    
    warnings.forEach(warning => {
        const color = warning.level === 'critical' ? '#e74c3c' : 
                     warning.level === 'high' ? '#e67e22' : '#f1c40f';
        
        // Add glowing circle
        L.circle(warning.coords, {
            color: color,
            fillColor: color,
            fillOpacity: 0.1,
            weight: 3,
            radius: warning.radius,
            className: 'glow-path'
        }).addTo(layerGroup);
        
        // Add warning marker
        const icon = L.divIcon({
            className: 'warning-marker glow-marker',
            html: `
                <div style="
                    background: ${color};
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    border: 3px solid white;
                    box-shadow: 0 0 20px ${color};
                    animation: pulse 1.5s infinite;
                ">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });
        
        L.marker(warning.coords, { icon: icon })
            .addTo(layerGroup)
            .bindPopup(`
                <div class="warning-popup">
                    <h4>⚠️ ${warning.title}</h4>
                    <p>${warning.description}</p>
                    <p><strong>Level:</strong> ${warning.level.toUpperCase()}</p>
                    <button onclick="window.location.href='safety-rules.html'">Safety Guide</button>
                </div>
            `);
    });
}

// Add Sea Surface Temperature Layer
function addSSTLayer(layerGroup) {
    // Simulate SST data points
    const sstData = [
        { coords: [20, 70], temp: 28, color: '#ff0000' },
        { coords: [18, 75], temp: 26, color: '#ff5500' },
        { coords: [22, 78], temp: 30, color: '#ff0000' },
        { coords: [16, 82], temp: 24, color: '#ffaa00' },
        { coords: [12, 85], temp: 22, color: '#ffff00' }
    ];
    
    sstData.forEach(point => {
        const circle = L.circleMarker(point.coords, {
            color: point.color,
            fillColor: point.color,
            fillOpacity: 0.4,
            radius: 15,
            weight: 2,
            className: 'glow-marker'
        }).addTo(layerGroup);
        
        circle.bindPopup(`
            <div class="sst-popup">
                <h4>🌡️ Sea Surface Temperature</h4>
                <p><strong>Temperature:</strong> ${point.temp}°C</p>
                <p><strong>Location:</strong> ${point.coords[0].toFixed(2)}°N, ${point.coords[1].toFixed(2)}°E</p>
            </div>
        `);
    });
}

// Add Incident Layers
function addIncidentLayers(layerGroup) {
    const incidents = [
        {
            coords: [17.6868, 83.2185],
            type: 'oil_spill',
            title: 'Oil Spill Reported',
            description: 'Marine pollution incident',
            time: '2 hours ago'
        },
        {
            coords: [11.6643, 92.7460],
            type: 'ship_distress',
            title: 'Ship in Distress',
            description: 'Vessel requiring assistance',
            time: '5 hours ago'
        },
        {
            coords: [9.9252, 76.2673],
            type: 'flooding',
            title: 'Coastal Flooding',
            description: 'High tide flooding reported',
            time: '1 day ago'
        }
    ];
    
    incidents.forEach(incident => {
        const icon = L.divIcon({
            className: 'incident-marker glow-marker',
            html: `
                <div style="
                    background: linear-gradient(135deg, #9b59b6, #8e44ad);
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    border: 3px solid white;
                    box-shadow: 0 0 15px rgba(155, 89, 182, 0.8);
                ">
                    <i class="fas fa-exclamation"></i>
                </div>
            `,
            iconSize: [35, 35],
            iconAnchor: [17.5, 35]
        });
        
        L.marker(incident.coords, { icon: icon })
            .addTo(layerGroup)
            .bindPopup(`
                <div class="incident-popup">
                    <h4>🚨 ${incident.title}</h4>
                    <p>${incident.description}</p>
                    <p><strong>Reported:</strong> ${incident.time}</p>
                    <button onclick="window.location.href='report-incident.html'">View Details</button>
                </div>
            `);
    });
}

// Add Ocean Currents with glowing effect
function addOceanCurrents(layerGroup) {
    const currents = [
        {
            coords: [[15.0, 70.0], [12.0, 75.0], [10.0, 80.0]],
            speed: 2.5,
            direction: 'SW'
        },
        {
            coords: [[20.0, 65.0], [18.0, 70.0], [16.0, 75.0]],
            speed: 1.8,
            direction: 'S'
        }
    ];
    
    currents.forEach(current => {
        const polyline = L.polyline(current.coords, {
            color: '#3498db',
            weight: 4,
            opacity: 0.7,
            dashArray: '20, 10',
            lineCap: 'round',
            className: 'glow-path'
        }).addTo(layerGroup);
        
        // Add arrow at the end
        L.polylineDecoration({
            patterns: [{
                offset: '100%',
                repeat: 0,
                symbol: L.Symbol.arrowHead({
                    pixelSize: 15,
                    pathOptions: {
                        fillOpacity: 0.8,
                        color: '#3498db',
                        weight: 0
                    }
                })
            }]
        }).addTo(polyline);
        
        polyline.bindPopup(`
            <div class="current-popup">
                <h4>🌊 Ocean Current</h4>
                <p><strong>Speed:</strong> ${current.speed} knots</p>
                <p><strong>Direction:</strong> ${current.direction}</p>
            </div>
        `);
    });
}

// Add Map Legend
function addMapLegend(map) {
    const legend = L.control({ position: 'bottomright' });
    
    legend.onAdd = function() {
        const div = L.DomUtil.create('div', 'map-legend');
        div.innerHTML = `
            <h4>Map Legend</h4>
            <div class="legend-item">
                <div class="legend-color" style="background: #3498db;"></div>
                <span class="legend-text">Your Location</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: #e74c3c;"></div>
                <span class="legend-text">Critical Warning</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: #f1c40f;"></div>
                <span class="legend-text">Medium Warning</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: #ff0000;"></div>
                <span class="legend-text">High SST</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: #9b59b6;"></div>
                <span class="legend-text">Incident Report</span>
            </div>
            <div class="legend-item">
                <div style="width: 20px; height: 3px; background: #3498db;"></div>
                <span class="legend-text">Ocean Current</span>
            </div>
        `;
        return div;
    };
    
    legend.addTo(map);
}

// Setup button navigation
function setupButtonNavigation() {
    // All buttons are now handled via onclick attributes in HTML
    console.log('Button navigation setup complete');
    
    // Add event listener for emergency panel buttons
    document.querySelectorAll('.emergency-panel button').forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (!this.hasAttribute('onclick')) {
                e.preventDefault();
                const text = this.textContent;
                showAlert('Emergency', `${text} feature activated`);
            }
        });
    });
}

// Initialize system features
function initializeSystem() {
    // Hazard data for modal
    window.hazardInfo = {
        waves: {
            title: 'High Waves',
            description: 'High waves occur when wave heights exceed normal conditions, often caused by distant storms or strong winds. These can cause coastal erosion, flooding, and pose dangers to maritime activities.',
            safety: '• Avoid coastal areas during warnings\n• Secure boats and equipment\n• Do not venture into sea\n• Follow evacuation orders',
            risk: 'Medium to High'
        },
        cyclone: {
            title: 'Cyclone',
            description: 'Cyclones are intense rotating storm systems with low pressure centers, strong winds, and heavy rain. They can cause widespread damage to coastal infrastructure and communities.',
            safety: '• Evacuate to designated shelters\n• Secure homes and property\n• Keep emergency kits ready\n• Stay away from windows',
            risk: 'High to Critical'
        },
        tsunami: {
            title: 'Tsunami',
            description: 'Tsunamis are series of ocean waves caused by underwater earthquakes, volcanic eruptions, or landslides. They can travel across entire ocean basins and cause catastrophic flooding.',
            safety: '• Move immediately to higher ground\n• Do not wait for official warnings\n• Stay away from beaches\n• Do not return until cleared',
            risk: 'Critical'
        },
        oil: {
            title: 'Oil Spill',
            description: 'Oil spills occur when petroleum is released into the marine environment, causing severe pollution and harm to marine life, ecosystems, and coastal communities.',
            safety: '• Avoid affected areas\n• Do not touch or collect oil\n• Report sightings immediately\n• Follow cleanup instructions',
            risk: 'Medium'
        },
        heatwave: {
            title: 'Marine Heatwave',
            description: 'Marine heatwaves are prolonged periods of abnormally high ocean temperatures that can cause coral bleaching, disrupt fisheries, and affect marine ecosystems.',
            safety: '• Monitor fishing conditions\n• Report coral bleaching\n• Stay updated on forecasts\n• Follow fishing advisories',
            risk: 'Low to Medium'
        },
        storm: {
            title: 'Storm Surge',
            description: 'Storm surge is the abnormal rise in seawater level during a storm, caused primarily by winds pushing water onshore and low atmospheric pressure.',
            safety: '• Evacuate low-lying areas\n• Move to higher ground\n• Do not drive through floodwaters\n• Secure property',
            risk: 'High'
        }
    };
    
    // Add click handlers to hazard cards
    document.querySelectorAll('.hazard-item').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('button')) {
                const hazard = this.getAttribute('data-hazard');
                showHazardInfo(hazard);
            }
        });
    });
    
    // Simulate system status changes
    simulateSystemStatus();
}

// Navigate to dashboards
function navigateToDashboard(role) {
    if (role === 'citizen') {
        window.location.href = 'citizen-dashboard.html';
    } else if (role === 'officer') {
        window.location.href = 'officer-index.html';
    }
}

// Show hazard information modal
function showHazardInfo(hazard) {
    const info = window.hazardInfo[hazard];
    if (!info) return;
    
    const modal = document.getElementById('hazardModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    const actions = document.querySelector('.modal-actions');
    
    title.textContent = info.title;
    body.innerHTML = `
        <div class="hazard-details">
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
                <i class="fas fa-${hazard === 'waves' ? 'water' : hazard === 'cyclone' ? 'wind' : hazard === 'tsunami' ? 'wave-square' : hazard === 'oil' ? 'oil-can' : hazard === 'heatwave' ? 'thermometer-full' : 'tornado'}" 
                   style="font-size: 40px; color: rgba(52, 152, 219, 0.9);"></i>
                <div>
                    <h4 style="margin: 0;">${info.title}</h4>
                    <p style="margin: 5px 0 0 0; opacity: 0.8;">Risk Level: ${info.risk}</p>
                </div>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <h5 style="margin: 0 0 10px 0; color: rgba(52, 152, 219, 0.9);">Description</h5>
                <p style="margin: 0; line-height: 1.6;">${info.description}</p>
            </div>
            
            <div style="background: rgba(231, 76, 60, 0.1); padding: 15px; border-radius: 10px; border-left: 4px solid rgba(231, 76, 60, 0.8);">
                <h5 style="margin: 0 0 10px 0; color: rgba(231, 76, 60, 0.9);">Safety Instructions</h5>
                <pre style="margin: 0; white-space: pre-wrap; font-family: inherit;">${info.safety}</pre>
            </div>
        </div>
    `;
    
    actions.style.display = 'flex';
    modal.style.display = 'flex';
}

// Close modal
function closeModal() {
    const modal = document.getElementById('hazardModal');
    const actions = document.querySelector('.modal-actions');
    
    modal.style.display = 'none';
    actions.style.display = 'flex';
}

// Show alert message
function showAlert(title, message) {
    const alertModal = document.getElementById('alertModal');
    const alertTitle = document.getElementById('alertTitle');
    const alertMessage = document.getElementById('alertMessage');
    
    alertTitle.textContent = title;
    alertMessage.textContent = message;
    alertModal.style.display = 'flex';
    
    setTimeout(() => {
        if (alertModal.style.display === 'flex') {
            closeAlert();
        }
    }, 5000);
}

// Close alert
function closeAlert() {
    document.getElementById('alertModal').style.display = 'none';
}

// Scroll to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Emergency call functions
function callEmergency() {
    // In real implementation, this would initiate a phone call
    // Using the tel: protocol for actual phone calls
    window.location.href = 'tel:108'; // India's emergency number
    
    // Show alert for web-based demo
    showAlert('Emergency Call', 'Dialing emergency services (108)...');
}

function callNumber(number) {
    // In real implementation: window.location.href = `tel:${number}`;
    // For demo purposes, we'll show an alert
    showAlert(`Calling ${number}`, `Connecting to emergency service: ${number}`);
    
    // Uncomment for actual phone call functionality:
    // window.location.href = `tel:${number}`;
}

// Fixed functions for opening pages
function openHazardsPage() {
    window.location.href = 'hazards.html';
}

function openSafetyPage() {
    window.location.href = 'safety-rules.html';
}

function openLiveMapPage() {
    window.location.href = 'live-map.html';
}

// Track INCOIS link clicks
function trackLink(type) {
    console.log(`INCOIS link clicked: ${type}`);
    // Analytics tracking
}

// Simulate system status changes
function simulateSystemStatus() {
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.querySelector('.status span');
    
    setInterval(() => {
        const statuses = [
            { color: '#2ecc71', text: 'System Active', animation: 'pulse' },
            { color: '#f39c12', text: 'Monitoring', animation: 'pulse 1s infinite' },
            { color: 'rgba(52, 152, 219, 0.9)', text: 'Normal Operation', animation: 'none' },
            { color: '#2ecc71', text: 'All Systems Go', animation: 'blink 1.5s infinite' }
        ];
        
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        statusDot.style.background = randomStatus.color;
        statusDot.style.boxShadow = `0 0 15px ${randomStatus.color}`;
        statusText.textContent = randomStatus.text;
        
        if (randomStatus.animation !== 'none') {
            statusDot.style.animation = randomStatus.animation;
        } else {
            statusDot.style.animation = '';
        }
    }, 8000);
}

// Add ripple effects to buttons
function addRippleEffects() {
    const buttons = document.querySelectorAll('button:not(.close-modal)');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.7);
                transform: scale(0);
                animation: ripple 0.6s linear;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
            `;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        button {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(style);
}

// Add hover effects
function addHoverEffects() {
    document.querySelectorAll('.role-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.card-icon i:first-child');
            if (icon) {
                icon.style.transform = 'scale(1.2) rotate(5deg)';
                icon.style.transition = 'transform 0.3s ease';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.card-icon i:first-child');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0)';
            }
        });
    });
    
    document.querySelectorAll('.hazard-item').forEach(card => {
        card.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.hazard-icon i');
            if (icon) {
                icon.style.transform = 'scale(1.3)';
                icon.style.transition = 'transform 0.3s ease';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.hazard-icon i');
            if (icon) {
                icon.style.transform = 'scale(1)';
            }
        });
    });
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
        closeAlert();
    }
    
    if (e.key === ' ' && document.activeElement.classList.contains('hazard-item')) {
        e.preventDefault();
        const hazard = document.activeElement.getAttribute('data-hazard');
        showHazardInfo(hazard);
    }
    
    if ((e.key === '+' || e.key === '=') && window.mainMap) {
        e.preventDefault();
        window.mainMap.zoomIn();
    }
    
    if (e.key === '-' && window.mainMap) {
        e.preventDefault();
        window.mainMap.zoomOut();
    }
});

// Export user location for other pages
if (typeof window.userLocation === 'undefined') {
    window.userLocation = null;
}

console.log('INCOIS Enhanced System Loaded: ' + new Date().toLocaleString());

// ========== NEW FUNCTIONS FOR SIGN IN / SIGN UP REDIRECTS ==========
// These functions are called from the role cards on the main index page
function showSignInModal(role) {
    if (role === 'citizen') {
        window.location.href = 'login.html';
    } else if (role === 'officer') {
        window.location.href = 'officer-index.html';
    }
}

function showSignUpModal(role) {
    if (role === 'citizen') {
        // Citizen signup modal is inside login.html – open with parameter to auto‑show modal
        window.location.href = 'login.html?action=signup';
    } else if (role === 'officer') {
        // Officer signup modal is inside officer.html – open with parameter
        window.location.href = 'officer-index.html?action=signup';
    }
}

// Override the original navigateToDashboard if needed (but we keep both)
// The existing navigateToDashboard function is already defined above, we leave it as is.