/**
 * Smart Home Surveillance - Application principale
 * Intégration WebSocket et gestion des données en temps réel
 */

class SmartHomeApp {
    constructor() {
        // Configuration pour ESP32-S3 - Modifier l'IP selon votre réseau
        this.esp32IP = '192.168.4.1'; // IP par défaut en mode AP, changer après connexion WiFi
        // Pour GitHub Pages: utiliser l'ESP32 directement (pas de serveur local)
        this.useLocalBackend = false; // false = connexion directe ESP32, true = serveur local
        this.apiBase = this.useLocalBackend ? '/api' : `http://${this.esp32IP}/api`;
        this.wsUrl = this.useLocalBackend ? `ws://${window.location.host}` : `ws://${this.esp32IP}/ws`;
        this.websocket = null;
        this.systemData = {
            devices: {},
            presence: {},
            energy: {},
            security: {}
        };
        this.charts = {};
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        
        this.initializeApp();
    }

    async initializeApp() {
        console.log('🏠 Initialisation Smart Home Surveillance...');
        
        // Initialiser les graphiques
        this.initializeCharts();
        
        // Connecter WebSocket
        this.connectWebSocket();
        
        // Charger les données initiales
        await this.loadInitialData();
        
        // Configurer le rafraîchissement automatique
        this.setupAutoRefresh();
        
        // Configurer les écouteurs d'événements
        this.setupEventListeners();
        
        console.log('✅ Application initialisée');
    }

    connectWebSocket() {
        try {
            console.log('🔌 Connexion WebSocket...');
            this.websocket = new WebSocket(this.wsUrl);
            
            this.websocket.onopen = () => {
                console.log('✅ WebSocket connecté');
                this.updateConnectionStatus(true);
                this.reconnectAttempts = 0;
                
                // Envoyer un message de test
                this.websocket.send(JSON.stringify({
                    type: 'ping',
                    timestamp: new Date().toISOString()
                }));
            };
            
            this.websocket.onmessage = (event) => {
                this.handleWebSocketMessage(event);
            };
            
            this.websocket.onclose = (event) => {
                console.log('❌ WebSocket déconnecté:', event.code, event.reason);
                this.updateConnectionStatus(false);
                this.attemptReconnect();
            };
            
            this.websocket.onerror = (error) => {
                console.error('❌ Erreur WebSocket:', error);
                this.updateConnectionStatus(false);
            };
            
        } catch (error) {
            console.error('❌ Erreur connexion WebSocket:', error);
            this.updateConnectionStatus(false);
        }
    }

    handleWebSocketMessage(event) {
        try {
            const data = JSON.parse(event.data);
            console.log('📨 Message WebSocket reçu:', data);
            
            switch (data.type) {
                case 'system_update':
                    this.handleSystemUpdate(data);
                    break;
                case 'device_change':
                    this.handleDeviceChange(data);
                    break;
                case 'energy_update':
                    this.handleEnergyUpdate(data);
                    break;
                case 'security_alert':
                    this.handleSecurityAlert(data);
                    break;
                case 'voice_command':
                    this.handleVoiceCommand(data);
                    break;
                case 'pong':
                    console.log('🏓 Pong reçu');
                    break;
                default:
                    console.log('📦 Message de type inconnu:', data.type);
            }
        } catch (error) {
            console.error('❌ Erreur traitement message WebSocket:', error);
        }
    }

    handleSystemUpdate(data) {
        if (data.data) {
            this.systemData = { ...this.systemData, ...data.data };
            this.updateUI();
        }
    }

    handleDeviceChange(data) {
        if (data.device && data.status !== undefined) {
            this.systemData.devices[data.device] = {
                ...this.systemData.devices[data.device],
                status: data.status,
                power: data.power || 0
            };
            this.updateDevices();
            this.showNotification(`Appareil ${data.device}: ${data.status ? 'ON' : 'OFF'}`, 'info');
        }
    }

    handleEnergyUpdate(data) {
        if (data.energy) {
            this.systemData.energy = { ...this.systemData.energy, ...data.energy };
            this.updateEnergy();
            this.updateCharts();
        }
    }

    handleSecurityAlert(data) {
        if (data.alert) {
            this.systemData.security = { ...this.systemData.security, ...data.alert };
            this.updateSecurity();
            this.showNotification(`Alerte sécurité: ${data.alert.message}`, 'warning');
        }
    }

    handleVoiceCommand(data) {
        console.log('🎤 Commande vocale reçue:', data);
        if (data.response) {
            this.showNotification(`Commande: ${data.command}`, 'info');
            this.showNotification(`Réponse: ${data.response}`, 'success');
        }
    }

    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
            
            console.log(`🔄 Tentative reconnexion ${this.reconnectAttempts}/${this.maxReconnectAttempts} dans ${delay}ms`);
            
            setTimeout(() => {
                this.connectWebSocket();
            }, delay);
        } else {
            console.error('❌ Nombre maximum de tentatives de reconnexion atteint');
            this.showNotification('Connexion perdue - Veuillez recharger la page', 'error');
        }
    }

    async loadInitialData() {
        try {
            console.log('📥 Chargement données initiales...');
            
            // Utiliser le backend local ou ESP32
            const endpoint = this.useLocalBackend ? '/api/status' : '/api/status';
            const response = await fetch(endpoint);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('📊 Données reçues:', data);
            
            if (this.useLocalBackend) {
                // Utiliser les données du serveur local
                this.systemData = data;
            } else {
                // Convertir les données ESP32 au format attendu
                this.systemData = {
                    devices: {
                        'salon_light': { id: 'salon_light', name: 'Lumière Salon', status: data.salon_light || false, power: data.salon_light ? 60 : 0, room: 'salon', type: 'light' },
                        'salon_ac': { id: 'salon_ac', name: 'Climatisation Salon', status: data.salon_ac || false, power: data.salon_ac ? 1500 : 0, room: 'salon', type: 'climate' },
                        'chambre_light': { id: 'chambre_light', name: 'Lumière Chambre', status: data.chambre_light || false, power: data.chambre_light ? 40 : 0, room: 'chambre', type: 'light' },
                        'chambre_ac': { id: 'chambre_ac', name: 'Climatisation Chambre', status: data.chambre_ac || false, power: data.chambre_ac ? 1200 : 0, room: 'chambre', type: 'climate' },
                        'cuisine_light': { id: 'cuisine_light', name: 'Lumière Cuisine', status: data.cuisine_light || false, power: data.cuisine_light ? 50 : 0, room: 'cuisine', type: 'light' },
                        'cuisine_ac': { id: 'cuisine_ac', name: 'Ventilateur Cuisine', status: data.cuisine_ac || false, power: data.cuisine_ac ? 100 : 0, room: 'cuisine', type: 'fan' },
                        'couloir_light': { id: 'couloir_light', name: 'Lumière Couloir', status: data.couloir_light || false, power: data.couloir_light ? 30 : 0, room: 'couloir', type: 'light' },
                        'couloir_ac': { id: 'couloir_ac', name: 'Ventilateur Couloir', status: data.couloir_ac || false, power: data.couloir_ac ? 80 : 0, room: 'couloir', type: 'fan' }
                    },
                    presence: {
                        'salon': data.pir_salon || false,
                        'chambre': data.pir_chambre || false,
                        'cuisine': data.pir_cuisine || false,
                        'couloir': data.pir_couloir || false
                    },
                    energy: {
                        voltage: data.voltage || 0,
                        current: data.current || 0,
                        power: data.power || 0,
                        energy: data.energy || 0,
                        daily_consumption: (data.energy || 0) * 1000,
                        alert_level: (data.power || 0) > 3000 ? 'critical' : (data.power || 0) > 2000 ? 'warning' : 'normal'
                    },
                    security: {
                        intrusion_detected: data.security_mode === 'ALERT',
                        mode: data.security_mode || 'NUIT_EXT_OFF',
                        last_alert: null
                    },
                    sensors: {
                        temp_salon: data.temp_salon || 0,
                        hum_salon: data.hum_salon || 0,
                        temp_chambre: data.temp_chambre || 0,
                        hum_chambre: data.hum_chambre || 0
                    },
                    alerts: []
                };
            }
            
            this.updateUI();
            console.log('✅ Données chargées avec succès');
            
        } catch (error) {
            console.error('❌ Erreur chargement données:', error);
            this.showNotification('Erreur de chargement des données', 'error');
            // Charger des données de démonstration en cas d'erreur
            this.loadDemoData();
        }
    }

    loadDemoData() {
        console.log('🎭 Chargement données de démonstration...');
        this.systemData = {
            devices: {
                salon_light: { id: 'salon_light', name: 'Lumière Salon', status: false, power: 60, room: 'salon', type: 'light' },
                salon_ac: { id: 'salon_ac', name: 'Climatisation Salon', status: false, power: 1500, room: 'salon', type: 'climate' },
                chambre_light: { id: 'chambre_light', name: 'Lumière Chambre', status: false, power: 40, room: 'chambre', type: 'light' },
                chambre_ac: { id: 'chambre_ac', name: 'Climatisation Chambre', status: false, power: 1200, room: 'chambre', type: 'climate' },
                cuisine_light: { id: 'cuisine_light', name: 'Lumière Cuisine', status: false, power: 50, room: 'cuisine', type: 'light' },
                cuisine_ac: { id: 'cuisine_ac', name: 'Ventilateur Cuisine', status: false, power: 100, room: 'cuisine', type: 'fan' },
                couloir_light: { id: 'couloir_light', name: 'Lumière Couloir', status: false, power: 30, room: 'couloir', type: 'light' },
                couloir_ac: { id: 'couloir_ac', name: 'Ventilateur Couloir', status: false, power: 80, room: 'couloir', type: 'fan' }
            },
            presence: {
                'salon': false,
                'chambre': false,
                'cuisine': false,
                'couloir': false
            },
            energy: {
                voltage: 220,
                current: 0,
                power: 0,
                energy: 0,
                daily_consumption: 0,
                alert_level: 'normal',
                hourly_data: []
            },
            security: {
                intrusion_detected: false,
                mode: 'NUIT_EXT_OFF',
                last_alert: null
            },
            sensors: {
                temp_salon: 22,
                hum_salon: 45,
                temp_chambre: 20,
                hum_chambre: 50
            },
            alerts: []
        };
        this.updateUI();
        this.showNotification('Mode démonstration activé', 'info');
    }

    updateUI() {
        this.updateDevices();
        this.updatePresence();
        this.updateEnergy();
        this.updateSecurity();
        this.updateCharts();
    }

    updateDevices() {
        const grid = document.getElementById('devices-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        const deviceIcons = {
            'salon_light': 'fa-lightbulb',
            'salon_ac': 'fa-snowflake',
            'chambre_light': 'fa-lightbulb',
            'chambre_ac': 'fa-snowflake',
            'cuisine_light': 'fa-lightbulb',
            'cuisine_ac': 'fa-fan',
            'couloir_light': 'fa-lightbulb',
            'couloir_ac': 'fa-fan',
            // Anciens noms pour compatibilité
            'lumieres_salon': 'fa-lightbulb',
            'climatisation': 'fa-snowflake',
            'television': 'fa-tv',
            'camera_exterieur': 'fa-camera',
            'lumieres_chambre': 'fa-lightbulb',
            'refrigerateur': 'fa-snowflake'
        };
        
        const deviceNames = {
            'lumieres_salon': 'Lumière Salon',
            'climatisation': 'Climatisation',
            'television': 'Télévision',
            'camera_exterieur': 'Caméra Extérieur',
            'lumieres_chambre': 'Lumière Chambre',
            'refrigerateur': 'Réfrigérateur'
        };
        
        Object.entries(this.systemData.devices || {}).forEach(([deviceId, device]) => {
            const card = document.createElement('div');
            card.className = `device-card glass-effect rounded-lg p-4 ${device.status ? 'bg-green-900 bg-opacity-30' : 'bg-gray-800 bg-opacity-30'}`;
            
            card.innerHTML = `
                <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center">
                        <i class="fas ${deviceIcons[deviceId] || 'fa-plug'} text-2xl mr-3 ${device.status ? 'text-green-400' : 'text-gray-400'}"></i>
                        <span class="font-semibold">${deviceNames[deviceId] || deviceId}</span>
                    </div>
                    <div class="w-12 h-6 bg-gray-600 rounded-full relative cursor-pointer" onclick="window.smartHome.toggleDevice('${deviceId}')">
                        <div class="absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${device.status ? 'translate-x-6 bg-green-400' : 'translate-x-1'}"></div>
                    </div>
                </div>
                <div class="text-sm opacity-75">
                    ${device.status ? `<span class="text-green-400">${device.power || 0}W</span>` : 'Éteint'}
                </div>
            `;
            
            grid.appendChild(card);
        });
    }

    updatePresence() {
        const grid = document.getElementById('presence-grid');
        const count = document.getElementById('presence-count');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        let presentCount = 0;
        const rooms = ['salon', 'chambre', 'exterieur', 'cuisine'];
        
        rooms.forEach(room => {
            const isPresent = this.systemData.presence && this.systemData.presence[room];
            if (isPresent) presentCount++;
            
            const roomDiv = document.createElement('div');
            roomDiv.className = `text-center p-2 rounded ${isPresent ? 'bg-green-800 bg-opacity-50' : 'bg-gray-800 bg-opacity-50'}`;
            roomDiv.innerHTML = `
                <i class="fas ${isPresent ? 'fa-user text-green-400' : 'fa-user-slash text-gray-400'}"></i>
                <div class="text-xs mt-1">${room.charAt(0).toUpperCase() + room.slice(1)}</div>
            `;
            grid.appendChild(roomDiv);
        });
        
        if (count) count.textContent = presentCount;
    }

    updateEnergy() {
        const energy = this.systemData.energy || {};
        const currentPower = document.getElementById('current-power');
        const dailyConsumption = document.getElementById('daily-consumption');
        const energyBar = document.getElementById('energy-bar');
        const energyLevel = document.getElementById('energy-level');
        
        if (currentPower) currentPower.textContent = `${(energy.current_power || 0).toLocaleString()} W`;
        if (dailyConsumption) dailyConsumption.textContent = `${((energy.daily_consumption || 0) / 1000).toFixed(2)} kWh aujourd'hui`;
        
        if (energyBar) {
            const percentage = Math.min(((energy.daily_consumption || 0) / 15000) * 100, 100);
            energyBar.style.width = `${percentage}%`;
        }
        
        if (energyLevel) {
            let level = 'Normal';
            let color = 'bg-green-500';
            if (energy.alert_level === 'warning') {
                level = 'Attention';
                color = 'bg-yellow-500';
            } else if (energy.alert_level === 'critical') {
                level = 'Critique';
                color = 'bg-red-500';
            }
            energyLevel.textContent = level;
            energyLevel.className = `${color} px-2 py-1 rounded-full text-xs glow-effect`;
        }
    }

    updateSecurity() {
        const security = this.systemData.security || {};
        const intrusionStatus = document.getElementById('intrusion-status');
        const unknownFaces = document.getElementById('unknown-faces');
        const activeCameras = document.getElementById('active-cameras');
        const securityStatus = document.getElementById('security-status');
        
        if (intrusionStatus) {
            intrusionStatus.textContent = security.intrusion_detected ? 'Détectée' : 'Aucune';
            intrusionStatus.className = security.intrusion_detected ? 'status-warning font-semibold' : 'status-online font-semibold';
        }
        
        if (unknownFaces) unknownFaces.textContent = security.unknown_faces || 0;
        
        if (activeCameras) {
            const onlineCount = security.cameras ? security.cameras.filter(c => c.status === 'online').length : 0;
            activeCameras.textContent = `${onlineCount}/${security.cameras ? security.cameras.length : 0}`;
        }
        
        if (securityStatus) {
            const status = security.intrusion_detected ? 'Alerte' : 'Sécurisé';
            const color = security.intrusion_detected ? 'bg-red-500' : 'bg-green-500';
            securityStatus.textContent = status;
            securityStatus.className = `${color} px-2 py-1 rounded-full text-xs glow-effect`;
        }
    }

    async toggleDevice(deviceId) {
        try {
            const currentStatus = this.systemData.devices[deviceId]?.status || false;
            const newStatus = !currentStatus;
            
            console.log(`🔄 Basculement appareil ${deviceId}: ${currentStatus} -> ${newStatus}`);
            
            // Envoyer via WebSocket si disponible
            if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
                this.websocket.send(JSON.stringify({
                    type: 'device_control',
                    device: deviceId,
                    action: newStatus ? 'on' : 'off',
                    timestamp: new Date().toISOString()
                }));
            } else {
                // Fallback via HTTP
                const response = await fetch(`${this.apiBase}/devices/${deviceId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus })
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
            }
            
            // Mettre à jour localement
            this.systemData.devices[deviceId] = {
                ...this.systemData.devices[deviceId],
                status: newStatus,
                power: newStatus ? (this.systemData.devices[deviceId]?.power || 50) : 0
            };
            
            this.updateDevices();
            this.showNotification(`${deviceId} ${newStatus ? 'allumé' : 'éteint'}`, 'success');
            
        } catch (error) {
            console.error('❌ Erreur basculement appareil:', error);
            this.showNotification('Erreur contrôle appareil', 'error');
        }
    }

    initializeCharts() {
        // Graphique de consommation
        const energyCtx = document.getElementById('energy-chart');
        if (energyCtx) {
            this.charts.energy = new Chart(energyCtx, {
                type: 'line',
                data: {
                    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
                    datasets: [{
                        label: 'Consommation (W)',
                        data: [500, 400, 800, 1200, 1500, 1800, 600],
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
                        x: { grid: { color: 'rgba(255, 255, 255, 0.1)' } }
                    }
                }
            });
        }
        
        // Graphique de répartition
        const distributionCtx = document.getElementById('distribution-chart');
        if (distributionCtx) {
            this.charts.distribution = new Chart(distributionCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Éclairage', 'Climatisation', 'Appareils', 'Autres'],
                    datasets: [{
                        data: [300, 1200, 400, 200],
                        backgroundColor: [
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(139, 92, 246, 0.8)',
                            'rgba(236, 72, 153, 0.8)',
                            'rgba(245, 158, 11, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: 'white' }
                        }
                    }
                }
            });
        }
    }

    updateCharts() {
        // Mettre à jour les graphiques avec les nouvelles données
        if (this.charts.energy && this.systemData.energy) {
            const currentPower = this.systemData.energy.current_power || 0;
            const newData = this.charts.energy.data.datasets[0].data;
            newData.push(currentPower);
            if (newData.length > 7) newData.shift();
            this.charts.energy.update();
        }
    }

    setupAutoRefresh() {
        // Rafraîchir les données toutes les 5 secondes si WebSocket n'est pas connecté
        setInterval(() => {
            if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
                this.loadInitialData();
            }
        }, 5000);
    }

    setupEventListeners() {
        // Écouteurs pour les interactions utilisateur
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('🔇 Page masquée - Pause rafraîchissement');
            } else {
                console.log('👁️ Page visible - Reprise rafraîchissement');
                this.loadInitialData();
            }
        });
        
        // Nettoyage à la fermeture
        window.addEventListener('beforeunload', () => {
            if (this.websocket) {
                this.websocket.close();
            }
        });
    }

    updateConnectionStatus(isConnected) {
        const statusElement = document.getElementById('connection-status');
        if (!statusElement) return;
        
        const indicator = statusElement.querySelector('span:first-child');
        const text = statusElement.querySelector('span:last-child');
        
        if (isConnected) {
            indicator.className = 'w-3 h-3 bg-green-500 rounded-full mr-2 glow-effect';
            text.textContent = 'En ligne';
            text.className = 'text-sm status-online font-semibold';
        } else {
            indicator.className = 'w-3 h-3 bg-red-500 rounded-full mr-2';
            text.textContent = 'Hors ligne';
            text.className = 'text-sm status-offline font-semibold';
        }
    }

    showNotification(message, type = 'info') {
        if (window.themeEnhancements && window.themeEnhancements.showNotification) {
            window.themeEnhancements.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    async refreshData() {
        await this.loadInitialData();
    }

    // Méthodes publiques
    getSystemData() {
        return this.systemData;
    }

    getConnectionStatus() {
        return this.websocket && this.websocket.readyState === WebSocket.OPEN;
    }
}

// Initialisation globale
let smartHome = null;

document.addEventListener('DOMContentLoaded', function() {
    smartHome = new SmartHomeApp();
    window.smartHome = smartHome;
    
    console.log('🏠 Smart Home Surveillance prêt !');
});
