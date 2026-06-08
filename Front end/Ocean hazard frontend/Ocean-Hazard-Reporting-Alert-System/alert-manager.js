// Alert Management Module

class AlertManager {
    static alertHistory = [];
    static alertSound = null;
    
    static init() {
        this.alertSound = document.getElementById('alertSound');
        this.loadAlertHistory();
    }
    
    static async sendPublicAlert() {
        if (!VerificationPanel.currentIncident) {
            toastr.error('No verified incident selected');
            return;
        }
        
        const incident = VerificationPanel.currentIncident;
        
        if (incident.status !== 'verified') {
            toastr.error('Only verified incidents can trigger public alerts');
            return;
        }
        
        // Confirm before sending
        if (!confirm('Send public alert to all channels?')) {
            return;
        }
        
        // Show sending progress
        toastr.info('Sending alerts to all channels...', 'Alert Dispatch', { timeOut: 3000 });
        
        try {
            // Simulate sending to different channels
            const results = await this.sendToAllChannels(incident);
            
            // Update alert counter
            this.updateAlertCounter();
            
            // Add to history
            this.addToHistory(incident, results);
            
            // Play alert sound
            this.playAlertSound();
            
            // Show success message
            toastr.success(`Alert sent successfully to ${results.successful} channels`);
            
            // Log audit
            App.logAudit('SEND_ALERT', {
                incidentId: incident.id,
                type: incident.type,
                location: incident.location,
                channels: results.channels
            });
            
        } catch (error) {
            toastr.error('Failed to send alert: ' + error.message);
        }
    }
    
    static async sendToAllChannels(incident) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const channels = CONFIG.ALERTS.CHANNELS;
                const alertMessage = this.createAlertMessage(incident);
                
                const results = {
                    successful: channels.length - 1, // Simulate one failure
                    failed: 1,
                    channels: channels,
                    message: alertMessage,
                    timestamp: new Date().toISOString()
                };
                
                resolve(results);
            }, 2000);
        });
    }
    
    static createAlertMessage(incident) {
        const template = VerificationPanel.getAlertTemplate(incident.type);
        let message = template.replace('{location}', incident.location.split(',')[0]);
        
        // Add severity level
        const severity = this.getSeverityLevel(incident);
        message = `[${severity}] ${message}`;
        
        // Add instructions based on hazard type
        message += this.getAdditionalInstructions(incident.type);
        
        // Add timestamp
        message += `\n\nIssued: ${new Date().toLocaleString()}`;
        message += `\nINCOIS Alert ID: AL${Date.now().toString().slice(-6)}`;
        
        return message;
    }
    
    static getSeverityLevel(incident) {
        if (incident.priority === 'critical') return 'EMERGENCY';
        if (incident.priority === 'high') return 'ALERT';
        return 'WARNING';
    }
    
    static getAdditionalInstructions(hazardType) {
        const instructions = {
            'High Waves': '\n\nSafety Instructions:\n• Avoid shoreline activities\n• Fishing boats return to shore\n• Stay away from beach areas',
            'Tsunami Alert': '\n\nImmediate Actions:\n• Move to higher ground immediately\n• Do not wait for official evacuation orders\n• Stay away from beaches and waterways',
            'Coastal Flooding': '\n\nSafety Instructions:\n• Avoid low-lying areas\n• Do not drive through flooded roads\n• Secure property and move to upper floors',
            'Oil Spill': '\n\nSafety Instructions:\n• Avoid affected waters\n• Report marine life distress\n• Follow cleanup crew instructions',
            'Storm Surge': '\n\nImmediate Actions:\n• Evacuate coastal areas\n• Secure boats and property\n• Monitor official updates'
        };
        
        return instructions[hazardType] || '\n\nFollow official instructions and stay tuned for updates.';
    }
    
    static updateAlertCounter() {
        const counter = document.getElementById('totalAlertsSent');
        const currentCount = parseInt(counter.textContent) || 0;
        counter.textContent = currentCount + 1;
        
        // Update App state
        App.state.systemStats.alertsSent = currentCount + 1;
    }
    
    static addToHistory(incident, results) {
        const alertRecord = {
            id: 'AL' + Date.now().toString().slice(-6),
            incidentId: incident.id,
            type: incident.type,
            location: incident.location,
            message: results.message,
            channels: results.channels,
            timestamp: results.timestamp,
            officer: App.state.currentOfficer?.name
        };
        
        this.alertHistory.unshift(alertRecord);
        
        // Keep only last 100 alerts
        if (this.alertHistory.length > 100) {
            this.alertHistory.pop();
        }
        
        // Update localStorage
        this.saveAlertHistory();
    }
    
    static loadAlertHistory() {
        const saved = localStorage.getItem('incois_alert_history');
        if (saved) {
            try {
                this.alertHistory = JSON.parse(saved);
            } catch (e) {
                this.alertHistory = [];
            }
        }
    }
    
    static saveAlertHistory() {
        localStorage.setItem('incois_alert_history', JSON.stringify(this.alertHistory));
    }
    
    static playAlertSound() {
        if (this.alertSound) {
            this.alertSound.currentTime = 0;
            this.alertSound.play().catch(e => {
                console.warn('Could not play alert sound:', e);
            });
        }
    }
    
    static showNewIncidentNotification(incident) {
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'incident-notification';
        notification.innerHTML = `
            <div class="notification-header ${incident.priority}">
                <i class="fas fa-exclamation-triangle"></i>
                <h4>New ${incident.priority.toUpperCase()} Incident</h4>
                <button class="close-notification">&times;</button>
            </div>
            <div class="notification-content">
                <p><strong>${incident.type}</strong> at ${incident.location}</p>
                <p>Confidence: ${incident.confidence}%</p>
                <div class="notification-actions">
                    <button onclick="IncidentManager.selectIncident(${incident.id})">View</button>
                    <button onclick="MapManager.zoomToIncident(${incident.id})">Locate</button>
                </div>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 10000);
        
        // Close button
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.remove();
        });
    }
    
    static getAlertStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todaysAlerts = this.alertHistory.filter(alert => 
            new Date(alert.timestamp) >= today
        );
        
        const byType = {};
        todaysAlerts.forEach(alert => {
            byType[alert.type] = (byType[alert.type] || 0) + 1;
        });
        
        return {
            totalToday: todaysAlerts.length,
            byType: byType,
            lastAlert: this.alertHistory[0]
        };
    }
    
    static testAlertSystem() {
        const testIncident = {
            id: 'TEST',
            type: 'System Test',
            location: 'Test Location',
            status: 'verified',
            priority: 'medium'
        };
        
        this.sendPublicAlert(testIncident);
    }
}