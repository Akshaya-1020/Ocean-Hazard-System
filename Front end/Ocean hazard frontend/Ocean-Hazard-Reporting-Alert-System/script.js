// Officer Dashboard - Full Functionality

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    // ---- Mock Data ----
    let incidentsData = [
        { id: 1, type: "High Waves", location: "Chennai Coast", lat: 13.0827, lng: 80.2707, priority: "high", status: "pending", time: "2025-01-15 10:30", reporter: "Rajesh K.", device: "iPhone", description: "Waves over 3m near Marina Beach", confidence: 85, aiHazard: "High Waves", aiConfidence: 85, socialPosts: 12, trendingScore: 68, urgency: "Medium", gpsValid: true, timestampValid: true, freshnessValid: true, spoofingValid: false },
        { id: 2, type: "Cyclone Warning", location: "Bay of Bengal", lat: 15.5, lng: 88.5, priority: "critical", status: "pending", time: "2025-01-15 09:15", reporter: "Anonymous", device: "Android", description: "Cyclone forming, high winds expected", confidence: 92, aiHazard: "Cyclone", aiConfidence: 92, socialPosts: 45, trendingScore: 92, urgency: "High", gpsValid: true, timestampValid: true, freshnessValid: true, spoofingValid: true },
        { id: 3, type: "Tsunami Alert", location: "Andaman Sea", lat: 11.7, lng: 92.7, priority: "critical", status: "verifying", time: "2025-01-15 08:00", reporter: "Coast Guard", device: "Satellite", description: "Seismic activity detected", confidence: 78, aiHazard: "Tsunami", aiConfidence: 78, socialPosts: 28, trendingScore: 85, urgency: "Critical", gpsValid: true, timestampValid: true, freshnessValid: false, spoofingValid: true },
        { id: 4, type: "Oil Spill", location: "Mumbai Harbour", lat: 19.076, lng: 72.877, priority: "medium", status: "verified", time: "2025-01-14 14:20", reporter: "Fisherman", device: "Mobile", description: "Oil slick visible", confidence: 65, aiHazard: "Oil Spill", aiConfidence: 65, socialPosts: 8, trendingScore: 45, urgency: "Low", gpsValid: true, timestampValid: false, freshnessValid: true, spoofingValid: true },
        { id: 5, type: "Storm Surge", location: "Odisha Coast", lat: 20.5, lng: 86.5, priority: "high", status: "pending", time: "2025-01-15 11:45", reporter: "Local Admin", device: "Desktop", description: "Coastal flooding expected", confidence: 88, aiHazard: "Storm Surge", aiConfidence: 88, socialPosts: 22, trendingScore: 79, urgency: "High", gpsValid: true, timestampValid: true, freshnessValid: true, spoofingValid: true }
    ];

    let selectedIncidentId = null;
    let map = null;
    let markers = [];

    // DOM Elements
    const loginScreen = document.getElementById('loginScreen');
    const dashboard = document.getElementById('dashboard');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const incidentListDiv = document.getElementById('incidentList');
    const filterPriority = document.getElementById('filterPriority');
    const filterStatus = document.getElementById('filterStatus');
    const searchIncident = document.getElementById('searchIncidents');
    const refreshQueueBtn = document.getElementById('refreshQueueBtn');

    // ---- Login Logic ----
    loginBtn.addEventListener('click', function() {
        const officerId = document.getElementById('officerId').value.trim();
        const password = document.getElementById('password').value.trim();
        const department = document.getElementById('department').value;
        if (!officerId || !password || !department) {
            toastr.warning('Please fill all fields', 'Login Required');
            return;
        }
        // Store officer info
        document.getElementById('currentOfficerName').innerText = officerId;
        document.getElementById('currentOfficerDept').innerText = department.split(' - ')[0];
        // Show dashboard
        loginScreen.style.display = 'none';
        dashboard.style.display = 'flex';
        initMap();
        renderIncidentList();
        updateStats();
        startAutoRefresh();
        toastr.success('Login successful! Welcome to INCOIS Command Center', 'Access Granted');
    });

    logoutBtn.addEventListener('click', function() {
        loginScreen.style.display = 'flex';
        dashboard.style.display = 'none';
        if (autoRefreshInterval) clearInterval(autoRefreshInterval);
        toastr.info('Logged out successfully', 'Session Ended');
    });

    // ---- Incident Management ----
    function renderIncidentList() {
        let filtered = [...incidentsData];
        const priority = filterPriority.value;
        const status = filterStatus.value;
        const search = searchIncident.value.toLowerCase();
        if (priority !== 'all') filtered = filtered.filter(inc => inc.priority === priority);
        if (status !== 'all') filtered = filtered.filter(inc => inc.status === status);
        if (search) filtered = filtered.filter(inc => inc.type.toLowerCase().includes(search) || inc.location.toLowerCase().includes(search));
        if (filtered.length === 0) {
            incidentListDiv.innerHTML = '<div style="text-align:center;padding:20px;">No incidents found</div>';
            document.getElementById('queueCount').innerText = '0';
            return;
        }
        document.getElementById('queueCount').innerText = filtered.length;
        incidentListDiv.innerHTML = filtered.map(inc => `
            <div class="incident-card ${inc.priority === 'critical' ? 'critical' : ''} ${inc.status === 'verified' ? 'verified' : ''}" data-id="${inc.id}">
                <div class="incident-header">
                    <span class="hazard-type">⚠️ ${inc.type}</span>
                    <span class="priority-tag priority-${inc.priority}">${inc.priority.toUpperCase()}</span>
                </div>
                <div class="incident-meta">
                    <i class="fas fa-map-marker-alt"></i> ${inc.location}
                    <span class="confidence-badge confidence-${inc.confidence > 70 ? 'high' : (inc.confidence > 50 ? 'medium' : 'low')}">${inc.confidence}% AI</span>
                </div>
                <div class="incident-time">
                    <i class="far fa-clock"></i> ${inc.time}
                    <span class="status-badge">${inc.status.toUpperCase()}</span>
                </div>
            </div>
        `).join('');
        // Add click listeners
        document.querySelectorAll('.incident-card').forEach(card => {
            card.addEventListener('click', () => selectIncident(parseInt(card.dataset.id)));
        });
    }

    function selectIncident(id) {
        selectedIncidentId = id;
        const incident = incidentsData.find(i => i.id === id);
        if (!incident) return;
        // Update UI selection highlight
        document.querySelectorAll('.incident-card').forEach(card => card.classList.remove('selected'));
        document.querySelector(`.incident-card[data-id="${id}"]`).classList.add('selected');
        // Update verification panel
        document.getElementById('verificationStatus').innerHTML = `<span class="status-value ${incident.status}">${incident.status.toUpperCase()}</span>`;
        document.getElementById('evidenceGps').innerText = `${incident.lat}, ${incident.lng}`;
        document.getElementById('evidenceTime').innerText = incident.time;
        document.getElementById('evidenceReporter').innerText = incident.reporter;
        document.getElementById('evidenceDevice').innerText = incident.device;
        document.getElementById('evidenceScore').innerText = incident.confidence > 70 ? 'High' : (incident.confidence > 50 ? 'Medium' : 'Low');
        document.getElementById('aiHazardType').innerText = incident.aiHazard;
        document.getElementById('aiConfidenceValue').innerText = `${incident.aiConfidence}%`;
        document.getElementById('confidenceFill').style.width = `${incident.aiConfidence}%`;
        document.getElementById('aiInsightsText').innerHTML = `AI analysis indicates ${incident.aiHazard} with ${incident.aiConfidence}% confidence. ${incident.priority === 'critical' ? 'Immediate attention required.' : 'Monitor situation.'}`;
        document.getElementById('postCount').innerText = incident.socialPosts;
        document.getElementById('trendingScore').innerText = incident.trendingScore;
        document.getElementById('urgencyLevel').innerText = incident.urgency;
        // Update integrity checks
        document.getElementById('gpsCheck').className = `check-item ${incident.gpsValid ? 'success' : 'danger'}`;
        document.getElementById('timestampCheck').className = `check-item ${incident.timestampValid ? 'success' : 'warning'}`;
        document.getElementById('freshnessCheck').className = `check-item ${incident.freshnessValid ? 'success' : 'pending'}`;
        document.getElementById('spoofingCheck').className = `check-item ${incident.spoofingValid ? 'success' : 'danger'}`;
        // Update alert preview
        const alertMsg = `INCOIS Alert: ${incident.type} detected near ${incident.location}. ${incident.priority === 'critical' ? 'Take immediate action.' : 'Stay cautious.'}`;
        document.getElementById('alertPreviewContent').innerHTML = `<p>${alertMsg}</p>`;
        document.getElementById('alertPreview').classList.remove('hidden');
        // Simulate social feed
        const socialFeed = document.getElementById('socialFeed');
        if (incident.socialPosts > 0) {
            socialFeed.innerHTML = `<div class="social-post"><div class="post-header"><span>@localnews</span><span>2 min ago</span></div><div class="post-content">⚠️ ${incident.type} reported in ${incident.location}. Authorities monitoring.</div></div>`;
        } else {
            socialFeed.innerHTML = '<div class="no-posts"><i class="fas fa-comment-slash"></i><p>No social media activity detected</p></div>';
        }
        // Update map highlight (zoom to incident)
        if (map) {
            map.setView([incident.lat, incident.lng], 10);
        }
    }

    function updateStats() {
        const pending = incidentsData.filter(i => i.status === 'pending').length;
        const verifying = incidentsData.filter(i => i.status === 'verifying').length;
        const verified = incidentsData.filter(i => i.status === 'verified').length;
        document.getElementById('pendingCount').innerText = pending;
        document.getElementById('verifyingCount').innerText = verifying;
        document.getElementById('verifiedCount').innerText = verified;
        document.getElementById('totalReportsCount').innerText = incidentsData.length;
        document.getElementById('activeHazardsCount').innerText = incidentsData.filter(i => i.status !== 'dismissed' && i.priority !== 'low').length;
    }

    function refreshQueue() {
        renderIncidentList();
        updateStats();
        toastr.info('Incident queue refreshed', 'Updated');
    }

    // ---- Map Initialization ----
    function initMap() {
        if (map) return;
        map = L.map('map').setView([20.5937, 78.9629], 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
        addMarkers();
    }

    function addMarkers() {
        markers.forEach(m => map.removeLayer(m));
        markers = [];
        incidentsData.forEach(inc => {
            let color = inc.status === 'verified' ? '#27ae60' : (inc.priority === 'critical' ? '#c0392b' : '#f1c40f');
            const marker = L.circleMarker([inc.lat, inc.lng], { radius: 8, color: color, fillOpacity: 0.7, weight: 2 })
                .bindPopup(`<b>${inc.type}</b><br>${inc.location}<br>Priority: ${inc.priority}<br>Status: ${inc.status}`)
                .addTo(map);
            markers.push(marker);
        });
    }

    // ---- Map Controls ----
    document.getElementById('zoomIndiaBtn').addEventListener('click', () => { if (map) map.setView([20.5937, 78.9629], 5); });
    document.getElementById('zoomHotspotsBtn').addEventListener('click', () => { if (map) map.setView([15.5, 88.5], 7); });
    document.getElementById('clearMapBtn').addEventListener('click', () => { if (map) map.setView([20.5937, 78.9629], 5); });
    // Layer toggles (simplified)
    document.getElementById('toggleCitizenReports').addEventListener('change', (e) => { addMarkers(); });
    document.getElementById('toggleSocialMedia').addEventListener('change', (e) => { });
    document.getElementById('toggleSatellite').addEventListener('change', (e) => {
        if (e.target.checked) {
            map.eachLayer(layer => { if (layer instanceof L.TileLayer) map.removeLayer(layer); });
            L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Esri' }).addTo(map);
        } else {
            map.eachLayer(layer => { if (layer instanceof L.TileLayer) map.removeLayer(layer); });
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
        }
        addMarkers();
    });
    // View buttons
    document.querySelectorAll('.map-control-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.map-control-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.innerText.trim();
            if (view === 'Verified') {
                const verified = incidentsData.filter(i => i.status === 'verified');
                if (verified.length) map.setView([verified[0].lat, verified[0].lng], 8);
            } else if (view === 'Heatmap') {
                toastr.info('Heatmap view would show density of incidents', 'Feature Demo');
            } else {
                map.setView([20.5937, 78.9629], 5);
            }
        });
    });

    // ---- Actions ----
    document.getElementById('verifyHazardBtn').addEventListener('click', () => {
        if (!selectedIncidentId) { toastr.warning('Select an incident first'); return; }
        const inc = incidentsData.find(i => i.id === selectedIncidentId);
        if (inc) {
            inc.status = 'verified';
            renderIncidentList();
            updateStats();
            selectIncident(selectedIncidentId);
            toastr.success(`Incident "${inc.type}" verified!`, 'Action Completed');
            document.getElementById('lastAction').innerText = `Verified ${inc.type} at ${new Date().toLocaleTimeString()}`;
        }
    });
    document.getElementById('sendAlertBtn').addEventListener('click', () => {
        if (!selectedIncidentId) { toastr.warning('Select an incident first'); return; }
        const inc = incidentsData.find(i => i.id === selectedIncidentId);
        if (inc) {
            toastr.success(`Public alert sent for ${inc.type} in ${inc.location} via SMS, WhatsApp, Push`, 'Alert Broadcasted');
            document.getElementById('totalAlertsSent').innerText = parseInt(document.getElementById('totalAlertsSent').innerText) + 1;
            document.getElementById('lastAction').innerText = `Alert sent for ${inc.type} at ${new Date().toLocaleTimeString()}`;
        }
    });
    document.getElementById('dismissReportBtn').addEventListener('click', () => {
        if (!selectedIncidentId) { toastr.warning('Select an incident first'); return; }
        const inc = incidentsData.find(i => i.id === selectedIncidentId);
        if (inc) {
            inc.status = 'dismissed';
            renderIncidentList();
            updateStats();
            selectedIncidentId = null;
            document.getElementById('verificationStatus').innerHTML = '<span class="status-value pending">No Selection</span>';
            document.getElementById('alertPreview').classList.add('hidden');
            toastr.warning(`Incident "${inc.type}" dismissed as false`, 'Report Dismissed');
            document.getElementById('lastAction').innerText = `Dismissed ${inc.type} at ${new Date().toLocaleTimeString()}`;
        }
    });
    document.getElementById('escalateBtn').addEventListener('click', () => {
        if (!selectedIncidentId) { toastr.warning('Select an incident first'); return; }
        const inc = incidentsData.find(i => i.id === selectedIncidentId);
        if (inc) {
            toastr.error(`Incident escalated to NDMA for immediate action!`, 'Escalated');
            document.getElementById('lastAction').innerText = `Escalated ${inc.type} to NDMA at ${new Date().toLocaleTimeString()}`;
        }
    });

    // ---- Auto Refresh & Time ----
    let autoRefreshInterval;
    function startAutoRefresh() {
        if (autoRefreshInterval) clearInterval(autoRefreshInterval);
        autoRefreshInterval = setInterval(() => {
            refreshQueue();
            addMarkers();
        }, 30000);
    }
    function updateDateTime() {
        const now = new Date();
        document.getElementById('currentDateTime').innerText = now.toLocaleString();
        document.getElementById('lastUpdateTime').innerText = 'Just now';
    }
    setInterval(updateDateTime, 1000);
    updateDateTime();

    // Event listeners for filters and search
    filterPriority.addEventListener('change', () => renderIncidentList());
    filterStatus.addEventListener('change', () => renderIncidentList());
    searchIncident.addEventListener('input', () => renderIncidentList());
    refreshQueueBtn.addEventListener('click', () => refreshQueue());

    // Toastr config
    toastr.options = { positionClass: 'toast-top-right', timeOut: 3000, progressBar: true };
});