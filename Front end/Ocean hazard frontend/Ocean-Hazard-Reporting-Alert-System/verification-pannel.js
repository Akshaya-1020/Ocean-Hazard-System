// Verification Panel Module

class VerificationPanel {
    static currentIncident = null;
    
    static init() {
        // Initialize event listeners
        this.setupEventListeners();
    }
    
    static setupEventListeners() {
        // Integrity check buttons
        document.querySelectorAll('.check-item').forEach(item => {
            item.addEventListener('click', function() {
                const checkType = this.querySelector('span').textContent;
                VerificationPanel.runIntegrityCheck(checkType);
            });
        });
    }
    
    static loadIncident(incident) {
        this.currentIncident = incident;
        
        // Update header
        this.updateIncidentHeader(incident);
        
        // Update evidence section
        this.updateEvidenceSection(incident);
        
        // Update AI analysis
        this.updateAIAnalysis(incident);
        
        // Update social media
        this.updateSocialMedia(incident);
        
        // Update integrity checks
        this.updateIntegrityChecks(incident);
        
        // Update action buttons state
        this.updateActionButtons(incident);
        
        // Update verification status
        this.updateVerificationStatus(incident);
    }
    
    static updateIncidentHeader(incident) {
        const header = document.getElementById('selectedIncidentHeader');
        header.innerHTML = `
            <div class="selected-incident-info">
                <h3>${incident.type}</h3>
                <div class="incident-meta">
                    <span class="location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${incident.location}
                    </span>
                    <span class="priority priority-${incident.priority}">
                        ${incident.priority.toUpperCase()} PRIORITY
                    </span>
                </div>
                <div class="incident-stats">
                    <span class="stat">
                        <i class="fas fa-robot"></i>
                        AI Confidence: ${incident.confidence}%
                    </span>
                    <span class="stat">
                        <i class="fas fa-clock"></i>
                        ${new Date(incident.timestamp).toLocaleString()}
                    </span>
                </div>
            </div>
        `;
    }
    
    static updateEvidenceSection(incident) {
        // Update photo
        const photo = document.getElementById('citizenPhoto');
        const placeholder = document.getElementById('photoPlaceholder');
        
        if (incident.photo) {
            photo.src = incident.photo;
            photo.classList.remove('hidden');
            placeholder.classList.add('hidden');
        } else {
            photo.classList.add('hidden');
            placeholder.classList.remove('hidden');
        }
        
        // Update evidence details
        document.getElementById('evidenceGps').textContent = incident.gps;
        document.getElementById('evidenceTime').textContent = 
            new Date(incident.timestamp).toLocaleString();
        document.getElementById('evidenceReporter').textContent = incident.reporter;
        document.getElementById('evidenceDevice').textContent = 
            this.getDeviceInfo(incident.reporter);
        document.getElementById('evidenceScore').textContent = 
            `${incident.evidenceScore || 'N/A'}%`;
    }
    
    static getDeviceInfo(reporter) {
        if (reporter.includes('Mobile')) return 'Mobile Device';
        if (reporter.includes('Camera')) return 'Fixed Camera';
        if (reporter.includes('Sensor')) return 'IoT Sensor';
        if (reporter.includes('Satellite')) return 'Satellite';
        return 'Unknown Device';
    }
    
    static updateAIAnalysis(incident) {
        const analysis = incident.aiAnalysis;
        
        document.getElementById('aiHazardType').textContent = analysis.type;
        document.getElementById('aiConfidenceValue').textContent = `${analysis.confidence}%`;
        document.getElementById('aiScore').textContent = `${analysis.confidence}%`;
        
        // Update confidence meter
        const confidenceFill = document.getElementById('confidenceFill');
        if (confidenceFill) {
            confidenceFill.style.width = `${analysis.confidence}%`;
            
            // Update color based on confidence
            if (analysis.confidence >= 80) {
                confidenceFill.style.background = 'linear-gradient(90deg, #27ae60, #2ecc71)';
            } else if (analysis.confidence >= 60) {
                confidenceFill.style.background = 'linear-gradient(90deg, #f39c12, #f1c40f)';
            } else {
                confidenceFill.style.background = 'linear-gradient(90deg, #e74c3c, #c0392b)';
            }
        }
        
        // Update insights
        document.getElementById('aiInsightsText').textContent = analysis.insights;
    }
    
    static updateSocialMedia(incident) {
        const posts = incident.socialMedia || [];
        
        document.getElementById('postCount').textContent = posts.length;
        
        // Calculate trending score
        const trendingScore = this.calculateTrendingScore(posts);
        document.getElementById('trendingScore').textContent = trendingScore;
        
        // Update urgency level
        const urgencyLevel = this.calculateUrgencyLevel(posts);
        document.getElementById('urgencyLevel').textContent = urgencyLevel;
        document.getElementById('socialActivity').textContent = 
            urgencyLevel.charAt(0).toUpperCase() + urgencyLevel.slice(1);
        
        // Update social feed
        const feed = document.getElementById('socialFeed');
        if (posts.length > 0) {
            feed.innerHTML = '';
            posts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.className = 'social-post';
                postElement.innerHTML = `
                    <div class="post-header">
                        <span class="post-user">${post.user}</span>
                        <span class="post-time">${post.time}</span>
                    </div>
                    <div class="post-content">${post.content}</div>
                `;
                feed.appendChild(postElement);
            });
        } else {
            feed.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-comment-slash"></i>
                    <p>No social media activity detected for this location</p>
                </div>
            `;
        }
    }
    
    static calculateTrendingScore(posts) {
        if (posts.length === 0) return 0;
        if (posts.length === 1) return 25;
        if (posts.length === 2) return 50;
        if (posts.length === 3) return 75;
        return 100;
    }
    
    static calculateUrgencyLevel(posts) {
        const urgentKeywords = ['emergency', 'urgent', 'danger', 'help', 'sos', 'evacuate'];
        const postText = posts.map(p => p.content.toLowerCase()).join(' ');
        
        let urgencyCount = 0;
        urgentKeywords.forEach(keyword => {
            if (postText.includes(keyword)) urgencyCount++;
        });
        
        if (urgencyCount >= 3) return 'critical';
        if (urgencyCount >= 1) return 'high';
        return posts.length > 0 ? 'medium' : 'low';
    }
    
    static updateIntegrityChecks(incident) {
        const checks = incident.integrityChecks;
        
        // GPS Check
        const gpsCheck = document.getElementById('gpsCheck');
        this.updateCheckItem(gpsCheck, checks.gps, 'GPS Location Verified');
        
        // Timestamp Check
        const timestampCheck = document.getElementById('timestampCheck');
        const isRecent = this.isRecentTimestamp(incident.timestamp);
        this.updateCheckItem(timestampCheck, checks.timestamp && isRecent, 'Timestamp Validation');
        
        // Freshness Check
        const freshnessCheck = document.getElementById('freshnessCheck');
        this.updateCheckItem(freshnessCheck, checks.freshness, 'Report Freshness');
        
        // Spoofing Check
        const spoofingCheck = document.getElementById('spoofingCheck');
        this.updateCheckItem(spoofingCheck, checks.antiSpoofing, 'Anti-Spoofing Check');
    }
    
    static updateCheckItem(element, passed, label) {
        if (!element) return;
        
        const icon = element.querySelector('i');
        const text = element.querySelector('span');
        
        if (passed) {
            element.className = 'check-item success';
            icon.className = 'fas fa-check-circle';
            text.textContent = `${label} ✓`;
        } else {
            element.className = 'check-item danger';
            icon.className = 'fas fa-times-circle';
            text.textContent = `${label} ✗`;
        }
    }
    
    static isRecentTimestamp(timestamp) {
        const reportTime = new Date(timestamp);
        const now = new Date();
        const hoursDiff = (now - reportTime) / (1000 * 60 * 60);
        return hoursDiff < 24; // Within 24 hours
    }
    
    static updateActionButtons(incident) {
        const verifyBtn = document.querySelector('.btn-verify');
        const alertBtn = document.querySelector('.btn-alert');
        const escalateBtn = document.querySelector('.btn-escalate');
        
        if (incident.status === 'verified') {
            verifyBtn.disabled = true;
            verifyBtn.innerHTML = '<i class="fas fa-check-double"></i><span>Verified</span><small>Already confirmed</small>';
            alertBtn.disabled = false;
        } else {
            verifyBtn.disabled = false;
            verifyBtn.innerHTML = '<i class="fas fa-check-double"></i><span>Verify Hazard</span><small>Mark as confirmed</small>';
            alertBtn.disabled = true;
        }
        
        // Enable escalate for critical incidents
        escalateBtn.disabled = incident.priority !== 'critical';
    }
    
    static updateVerificationStatus(incident) {
        const statusElement = document.getElementById('verificationStatus');
        statusElement.textContent = incident.status.toUpperCase();
        statusElement.className = `status-value ${incident.status}`;
    }
    
    static verifyHazard() {
        if (!this.currentIncident) {
            toastr.error('No incident selected');
            return;
        }
        
        // Update incident status
        const success = IncidentManager.updateIncidentStatus(this.currentIncident.id, 'verified');
        
        if (success) {
            // Update UI
            this.updateVerificationStatus({ ...this.currentIncident, status: 'verified' });
            this.updateActionButtons({ ...this.currentIncident, status: 'verified' });
            
            // Update map marker
            MapManager.updateMarkerVisibility(this.currentIncident.id);
            
            // Show alert preview
            this.showAlertPreview();
            
            // Log audit
            App.logAudit('VERIFY_HAZARD', {
                incidentId: this.currentIncident.id,
                type: this.currentIncident.type,
                location: this.currentIncident.location
            });
            
            toastr.success('Hazard verified successfully');
        } else {
            toastr.error('Failed to verify hazard');
        }
    }
    
    static dismissReport() {
        if (!this.currentIncident) {
            toastr.error('No incident selected');
            return;
        }
        
        if (confirm('Are you sure you want to dismiss this report? This action cannot be undone.')) {
            // Update incident status
            const success = IncidentManager.updateIncidentStatus(this.currentIncident.id, 'dismissed');
            
            if (success) {
                // Remove from map
                MapManager.removeMarker(this.currentIncident.id);
                
                // Clear selection
                this.clearSelection();
                
                // Log audit
                App.logAudit('DISMISS_REPORT', {
                    incidentId: this.currentIncident.id,
                    type: this.currentIncident.type,
                    reason: 'Officer dismissed'
                });
                
                toastr.info('Report dismissed');
            }
        }
    }
    
    static escalateToNDMA() {
        if (!this.currentIncident) {
            toastr.error('No incident selected');
            return;
        }
        
        // In real app, this would send to NDMA system
        toastr.info(`Incident escalated to NDMA: ${this.currentIncident.type}`);
        
        // Log audit
        App.logAudit('ESCALATE_TO_NDMA', {
            incidentId: this.currentIncident.id,
            type: this.currentIncident.type,
            priority: this.currentIncident.priority
        });
    }
    
    static showAlertPreview() {
        if (!this.currentIncident) return;
        
        const preview = document.getElementById('alertPreview');
        const content = document.getElementById('alertPreviewContent');
        
        const template = this.getAlertTemplate(this.currentIncident.type);
        const alertMessage = template.replace('{location}', this.currentIncident.location.split(',')[0]);
        
        content.innerHTML = `<p>${alertMessage}</p>`;
        preview.classList.remove('hidden');
    }
    
    static getAlertTemplate(hazardType) {
        const templates = CONFIG.ALERTS.TEMPLATES;
        
        switch(hazardType.toLowerCase()) {
            case 'high waves': return templates.HIGH_WAVES;
            case 'tsunami alert': return templates.TSUNAMI;
            case 'coastal flooding': return templates.FLOODING;
            case 'oil spill': return templates.OIL_SPILL;
            case 'storm surge': return templates.STORM_SURGE;
            default: return templates.HIGH_WAVES;
        }
    }
    
    static clearSelection() {
        this.currentIncident = null;
        
        // Reset UI
        const header = document.getElementById('selectedIncidentHeader');
        header.innerHTML = `
            <div class="no-selection">
                <i class="fas fa-mouse-pointer"></i>
                <h3>Select an incident from the queue</h3>
                <p>Click on any incident in the queue to begin verification process</p>
            </div>
        `;
        
        // Reset verification status
        document.getElementById('verificationStatus').textContent = 'No Selection';
        document.getElementById('verificationStatus').className = 'status-value pending';
        
        // Hide alert preview
        document.getElementById('alertPreview').classList.add('hidden');
        
        IncidentManager.clearSelection();
    }
    
    static updateSocialActivity() {
        if (!this.currentIncident) return;
        
        // Simulate new social media posts
        if (Math.random() > 0.7) {
            const newPost = {
                user: ['@coastal_alert', '@weather_update', '@safety_first'][Math.floor(Math.random() * 3)],
                time: 'Just now',
                content: `New reports of ${this.currentIncident.type.toLowerCase()} in the area. Stay safe! #INCOIS`
            };
            
            this.currentIncident.socialMedia.unshift(newPost);
            this.updateSocialMedia(this.currentIncident);
        }
    }
    
    static runIntegrityCheck(checkType) {
        if (!this.currentIncident) return;
        
        // Simulate running check
        toastr.info(`Running ${checkType}...`);
        
        setTimeout(() => {
            // In real app, this would be API call
            const passed = Math.random() > 0.3;
            
            if (passed) {
                toastr.success(`${checkType} passed`);
            } else {
                toastr.warning(`${checkType} failed - manual review recommended`);
            }
            
            // Update check item
            const checkId = checkType.toLowerCase().replace(' ', '') + 'Check';
            const element = document.getElementById(checkId);
            if (element) {
                this.updateCheckItem(element, passed, checkType);
            }
        }, 1000);
    }
}