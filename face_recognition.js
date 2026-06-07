/**
 * Reconnaissance Faciale pour Smart Home Surveillance
 * Simulation de détection faciale avec WebRTC et API
 */

class FaceRecognition {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.context = null;
        this.isScanning = false;
        this.knownFaces = [];
        this.unknownFaces = [];
        this.detectionInterval = null;
        
        this.initializeElements();
        this.loadKnownFaces();
    }

    initializeElements() {
        this.video = document.getElementById('camera-video');
        this.canvas = document.createElement('canvas');
        this.context = this.canvas.getContext('2d');
        
        if (!this.video) {
            console.warn('❌ Élément vidéo non trouvé');
            return;
        }
    }

    async startScanning() {
        if (this.isScanning) return;

        try {
            console.log('📷 Démarrage scan facial...');
            
            // Demander accès à la caméra
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            this.video.srcObject = stream;
            this.isScanning = true;
            
            // Mettre à jour l'interface
            this.updateScanButton(true);
            this.updateCameraStatus('Caméra active');
            
            // Démarrer la détection
            this.startFaceDetection();
            
            console.log('✅ Scan facial démarré avec succès');
            
        } catch (error) {
            console.error('❌ Erreur démarrage caméra:', error);
            this.handleCameraError(error);
        }
    }

    stopScanning() {
        if (!this.isScanning) return;

        console.log('⏹️ Arrêt scan facial...');
        
        // Arrêter le flux vidéo
        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }

        // Arrêter la détection
        if (this.detectionInterval) {
            clearInterval(this.detectionInterval);
            this.detectionInterval = null;
        }

        this.isScanning = false;
        this.updateScanButton(false);
        this.updateCameraStatus('Caméra inactive');
        
        // Nettoyer le canvas
        this.clearDetectionCanvas();
        
        console.log('✅ Scan facial arrêté');
    }

    startFaceDetection() {
        if (!this.isScanning) return;

        this.detectionInterval = setInterval(() => {
            this.detectFaces();
        }, 2000); // Détection toutes les 2 secondes
    }

    detectFaces() {
        if (!this.video || !this.isScanning) return;

        // Simuler la détection faciale
        // Dans une vraie application, vous utiliseriez face-api.js ou TensorFlow.js
        
        const canvas = document.getElementById('face-detection-container');
        if (!canvas) return;

        // Effacer les détections précédentes
        canvas.innerHTML = '';

        // Simuler détection de visage
        if (Math.random() > 0.6) {
            this.simulateFaceDetection(canvas);
        } else {
            // Simuler visage connu
            if (this.knownFaces.length > 0 && Math.random() > 0.3) {
                this.simulateKnownFaceDetection(canvas);
            }
        }
    }

    simulateFaceDetection(container) {
        const faceBox = document.createElement('div');
        faceBox.className = 'absolute border-2 border-red-500 rounded';
        faceBox.style.cssText = `
            left: ${Math.random() * 60 + 20}%;
            top: ${Math.random() * 40 + 20}%;
            width: 80px;
            height: 100px;
            animation: pulse-alert 2s infinite;
        `;

        const label = document.createElement('div');
        label.className = 'absolute -top-6 left-0 bg-red-500 text-white text-xs px-2 py-1 rounded';
        label.textContent = 'Inconnu';

        faceBox.appendChild(label);
        container.appendChild(faceBox);

        // Ajouter aux visages inconnus
        this.unknownFaces.push({
            id: Date.now(),
            detectedAt: new Date().toISOString(),
            confidence: 0.85 + Math.random() * 0.15
        });

        // Mettre à jour les statistiques
        this.updateUnknownFacesCount();
        
        console.log('👁️ Visage inconnu détecté');
    }

    simulateKnownFaceDetection(container) {
        const knownFace = this.knownFaces[Math.floor(Math.random() * this.knownFaces.length)];
        
        const faceBox = document.createElement('div');
        faceBox.className = 'absolute border-2 border-green-500 rounded';
        faceBox.style.cssText = `
            left: ${Math.random() * 60 + 20}%;
            top: ${Math.random() * 40 + 20}%;
            width: 80px;
            height: 100px;
        `;

        const label = document.createElement('div');
        label.className = 'absolute -top-6 left-0 bg-green-500 text-white text-xs px-2 py-1 rounded';
        label.textContent = knownFace.name;

        const confidence = document.createElement('div');
        confidence.className = 'absolute -bottom-6 left-0 text-xs text-green-400';
        confidence.textContent = `${(0.90 + Math.random() * 0.10).toFixed(2)}%`;

        faceBox.appendChild(label);
        faceBox.appendChild(confidence);
        container.appendChild(faceBox);

        console.log(`👤 Visage connu détecté: ${knownFace.name}`);
    }

    addKnownFace(name) {
        const face = {
            id: Date.now(),
            name: name,
            addedAt: new Date().toISOString(),
            confidence: 0.95,
            avatar: this.generateAvatar(name),
            lastSeen: null
        };

        this.knownFaces.push(face);
        this.saveKnownFaces();
        this.updateKnownFacesList();
        
        console.log(`✅ Visage ajouté: ${name}`);
        return face;
    }

    removeKnownFace(faceId) {
        this.knownFaces = this.knownFaces.filter(face => face.id !== faceId);
        this.saveKnownFaces();
        this.updateKnownFacesList();
        
        console.log(`🗑️ Visage supprimé: ${faceId}`);
    }

    generateAvatar(name) {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];
        const colorIndex = name.charCodeAt(0) % colors.length;
        const backgroundColor = colors[colorIndex];
        
        const initials = name.split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase();
        
        const svg = `
            <svg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                <rect width="60" height="60" fill="${backgroundColor}" rx="30"/>
                <text x="30" y="35" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="white" text-anchor="middle">${initials}</text>
            </svg>
        `;
        
        return `data:image/svg+xml;base64,${btoa(svg)}`;
    }

    updateKnownFacesList() {
        const list = document.getElementById('known-faces-list');
        const count = document.getElementById('known-faces-count');
        
        if (!list) return;

        list.innerHTML = '';
        
        this.knownFaces.forEach(face => {
            const faceCard = document.createElement('div');
            faceCard.className = 'flex items-center space-x-3 p-2 bg-gray-800 rounded-lg';
            faceCard.innerHTML = `
                <img src="${face.avatar}" alt="${face.name}" class="w-10 h-10 rounded-full">
                <div class="flex-1">
                    <div class="font-semibold text-sm">${face.name}</div>
                    <div class="text-xs text-gray-400">Ajouté: ${new Date(face.addedAt).toLocaleDateString()}</div>
                </div>
                <button onclick="faceRecognition.removeKnownFace(${face.id})" class="text-red-400 hover:text-red-300">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            list.appendChild(faceCard);
        });

        if (count) {
            count.textContent = this.knownFaces.length;
        }
    }

    updateUnknownFacesCount() {
        const count = document.getElementById('unknown-faces-count');
        const unknownFacesCount = document.getElementById('unknown-faces');
        
        if (count) {
            count.textContent = this.unknownFaces.length;
        }
        
        if (unknownFacesCount) {
            unknownFacesCount.textContent = this.unknownFaces.length;
        }
    }

    updateScanButton(isScanning) {
        const button = document.getElementById('scan-button-text');
        const counter = document.getElementById('face-counter');
        
        if (button) {
            button.textContent = isScanning ? 'Arrêter' : 'Scanner';
        }
        
        if (counter) {
            counter.textContent = isScanning ? 'Scan actif' : '0 visage';
        }
    }

    updateCameraStatus(status) {
        const statusElement = document.getElementById('camera-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }

    clearDetectionCanvas() {
        const container = document.getElementById('face-detection-container');
        if (container) {
            container.innerHTML = '';
        }
    }

    handleCameraError(error) {
        const messages = {
            'NotAllowedError': 'Permission caméra refusée',
            'NotFoundError': 'Aucune caméra trouvée',
            'NotReadableError': 'Caméra déjà utilisée',
            'OverconstrainedError': 'Caméra non compatible',
            'default': 'Erreur de caméra inconnue'
        };

        const message = messages[error.name] || messages.default;
        this.updateCameraStatus(`Erreur: ${message}`);
        
        console.error('❌ Erreur caméra:', error);
    }

    saveKnownFaces() {
        try {
            const data = {
                knownFaces: this.knownFaces,
                unknownFaces: this.unknownFaces.slice(-50), // Garder seulement les 50 derniers
                lastSaved: new Date().toISOString()
            };
            localStorage.setItem('faceRecognitionData', JSON.stringify(data));
        } catch (error) {
            console.error('❌ Erreur sauvegarde visages:', error);
        }
    }

    loadKnownFaces() {
        try {
            const savedData = localStorage.getItem('faceRecognitionData');
            if (savedData) {
                const data = JSON.parse(savedData);
                this.knownFaces = data.knownFaces || [];
                this.unknownFaces = data.unknownFaces || [];
                
                console.log(`📂 ${this.knownFaces.length} visages connus chargés`);
                this.updateKnownFacesList();
                this.updateUnknownFacesCount();
            }
        } catch (error) {
            console.error('❌ Erreur chargement visages:', error);
        }
    }

    getStats() {
        return {
            known: this.knownFaces.length,
            unknown: this.unknownFaces.length,
            total: this.knownFaces.length + this.unknownFaces.length
        };
    }

    clearUnknownFaces() {
        this.unknownFaces = [];
        this.saveKnownFaces();
        this.updateUnknownFacesCount();
        console.log('🗑️ Visages inconnus effacés');
    }

    exportData() {
        const data = {
            knownFaces: this.knownFaces,
            stats: this.getStats(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `face_recognition_data_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        console.log('📤 Données exportées');
    }
}

// Fonctions globales pour compatibilité
let faceRecognition = null;

function toggleFaceScanning() {
    if (!faceRecognition) {
        faceRecognition = new FaceRecognition();
    }
    
    if (faceRecognition.isScanning) {
        faceRecognition.stopScanning();
    } else {
        faceRecognition.startScanning();
    }
}

function showAddFaceDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    dialog.innerHTML = `
        <div class="bg-gray-900 rounded-xl p-6 max-w-md">
            <h3 class="text-xl font-semibold mb-4">Ajouter un visage connu</h3>
            <input type="text" id="face-name-input" placeholder="Nom de la personne" 
                   class="w-full p-2 bg-gray-800 rounded border border-gray-700 focus:border-blue-500 focus:outline-none mb-4">
            <div class="flex space-x-3">
                <button onclick="addKnownFace()" class="bg-green-600 px-4 py-2 rounded hover:bg-green-700">
                    Ajouter
                </button>
                <button onclick="this.closest('.fixed').remove()" class="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700">
                    Annuler
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(dialog);
    
    // Focus sur l'input
    setTimeout(() => {
        document.getElementById('face-name-input').focus();
    }, 100);
}

function addKnownFace() {
    const input = document.getElementById('face-name-input');
    const name = input.value.trim();
    
    if (!name) {
        input.classList.add('border-red-500');
        return;
    }
    
    if (!faceRecognition) {
        faceRecognition = new FaceRecognition();
    }
    
    faceRecognition.addKnownFace(name);
    
    // Fermer le dialogue
    document.querySelector('.fixed').remove();
    
    // Afficher confirmation
    showNotification(`Visage "${name}" ajouté avec succès`, 'success');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 p-4 rounded-lg shadow-lg z-50 slide-in ${
        type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600'
    }`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'
            } mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', function() {
    faceRecognition = new FaceRecognition();
    console.log('👤 Reconnaissance faciale initialisée');
});
