/**
 * Contrôle Vocal pour Smart Home Surveillance
 * Intégration avec Web Speech API et backend FastAPI
 */

class VoiceControl {
    constructor() {
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.apiEndpoint = 'http://192.168.100.12:8000/api/v1/voice';
        
        this.initializeRecognition();
        this.loadVoiceSettings();
    }

    initializeRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn('❌ Reconnaissance vocale non supportée par ce navigateur');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.lang = 'fr-FR';
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;

        this.recognition.onstart = () => {
            console.log('🎤 Écoute vocale démarrée');
            this.updateUI(true);
            this.showListeningIndicator();
        };

        this.recognition.onresult = async (event) => {
            const command = event.results[0][0].transcript;
            console.log('🗣️ Commande détectée:', command);
            
            await this.processCommand(command);
            this.speakResponse(command);
        };

        this.recognition.onerror = (event) => {
            console.error('❌ Erreur reconnaissance vocale:', event.error);
            this.handleError(event.error);
        };

        this.recognition.onend = () => {
            console.log('🔇 Écoute vocale terminée');
            this.updateUI(false);
            this.hideListeningIndicator();
        };
    }

    async processCommand(command) {
        try {
            const response = await fetch(`${this.apiEndpoint}/command`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    command: command,
                    user_id: 'web_user'
                })
            });

            const result = await response.json();
            
            if (result.success) {
                console.log('✅ Commande traitée:', result.response);
                this.showCommandFeedback(command, result.response, true);
                
                // Rafraîchir les données système
                if (window.smartHome) {
                    window.smartHome.refreshData();
                }
            } else {
                console.error('❌ Erreur traitement commande:', result.message);
                this.showCommandFeedback(command, result.message, false);
            }
        } catch (error) {
            console.error('❌ Erreur API voix:', error);
            this.showCommandFeedback(command, 'Erreur de connexion', false);
        }
    }

    speakResponse(command) {
        if (!this.synthesis) return;

        const responses = {
            'allume': 'J\'allume',
            'éteins': 'J\'éteins',
            'consommation': 'La consommation actuelle est de',
            'coût': 'Le coût journalier est de',
            'état': 'Le mode actuel est',
            'sécurité': 'Mode sécurité',
            'default': 'Commande reçue'
        };

        let response = responses.default;
        for (const [key, value] of Object.entries(responses)) {
            if (command.toLowerCase().includes(key)) {
                response = value;
                break;
            }
        }

        const utterance = new SpeechSynthesisUtterance(response);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 0.8;

        this.synthesis.speak(utterance);
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
            this.isListening = true;
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
        }
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    updateUI(isListening) {
        const indicator = document.getElementById('voice-indicator');
        const buttonText = document.getElementById('voice-button-text');
        const button = document.querySelector('button[onclick="toggleVoiceControl()"]');

        if (isListening) {
            indicator.classList.add('active');
            buttonText.textContent = 'Arrêter';
            button.classList.add('bg-red-600');
            button.classList.remove('bg-blue-600');
        } else {
            indicator.classList.remove('active');
            buttonText.textContent = 'Démarrer';
            button.classList.remove('bg-red-600');
            button.classList.add('bg-blue-600');
        }
    }

    showListeningIndicator() {
        // Créer une animation d'écoute
        const indicator = document.createElement('div');
        indicator.id = 'voice-listening-overlay';
        indicator.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        indicator.innerHTML = `
            <div class="bg-gray-900 rounded-xl p-8 text-center">
                <div class="mb-4">
                    <div class="w-16 h-16 mx-auto bg-red-500 rounded-full animate-pulse"></div>
                </div>
                <h3 class="text-xl font-semibold mb-2">Écoute en cours...</h3>
                <p class="text-gray-400">Dites votre commande</p>
            </div>
        `;
        document.body.appendChild(indicator);
    }

    hideListeningIndicator() {
        const overlay = document.getElementById('voice-listening-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    showCommandFeedback(command, response, success) {
        const feedback = document.createElement('div');
        feedback.className = `fixed top-20 right-4 p-4 rounded-lg shadow-lg z-50 slide-in ${
            success ? 'bg-green-600' : 'bg-red-600'
        }`;
        feedback.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${success ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>
                <div>
                    <div class="font-semibold">${command}</div>
                    <div class="text-sm opacity-90">${response}</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 3000);
    }

    handleError(error) {
        const messages = {
            'no-speech': 'Aucune parole détectée',
            'audio-capture': 'Microphone non disponible',
            'not-allowed': 'Permission microphone refusée',
            'network': 'Erreur réseau',
            'default': 'Erreur de reconnaissance vocale'
        };

        const message = messages[error] || messages.default;
        this.showCommandFeedback('Erreur', message, false);
    }

    loadVoiceSettings() {
        // Charger les préférences vocales depuis localStorage
        const settings = localStorage.getItem('voiceSettings');
        if (settings) {
            try {
                const voiceSettings = JSON.parse(settings);
                this.voiceSettings = { ...this.getDefaultSettings(), ...voiceSettings };
            } catch (error) {
                this.voiceSettings = this.getDefaultSettings();
            }
        } else {
            this.voiceSettings = this.getDefaultSettings();
        }
    }

    getDefaultSettings() {
        return {
            language: 'fr-FR',
            rate: 0.9,
            pitch: 1,
            volume: 0.8,
            enabled: true
        };
    }

    saveVoiceSettings() {
        localStorage.setItem('voiceSettings', JSON.stringify(this.voiceSettings));
    }

    getCommands() {
        return [
            'Allume la lumière du salon',
            'Éteins la lumière du salon',
            'Allume toutes les lumières',
            'Éteins toutes les lumières',
            'Quelle est la consommation actuelle',
            'Quel est le coût journalier',
            'Quel est l\'état du système',
            'Active la sécurité',
            'Désactive la sécurité',
            'Allume la climatisation',
            'Éteins la climatisation'
        ];
    }

    showHelp() {
        const commands = this.getCommands();
        const helpDialog = document.createElement('div');
        helpDialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        helpDialog.innerHTML = `
            <div class="bg-gray-900 rounded-xl p-6 max-w-md max-h-96 overflow-y-auto">
                <h3 class="text-xl font-semibold mb-4">Commandes Vocales</h3>
                <ul class="space-y-2">
                    ${commands.map(cmd => `<li class="text-gray-300">• ${cmd}</li>`).join('')}
                </ul>
                <button onclick="this.closest('.fixed').remove()" class="mt-4 bg-blue-600 px-4 py-2 rounded">
                    Fermer
                </button>
            </div>
        `;
        document.body.appendChild(helpDialog);
    }
}

// Fonctions globales pour compatibilité
let voiceControl = null;

function toggleVoiceControl() {
    if (!voiceControl) {
        voiceControl = new VoiceControl();
    }
    voiceControl.toggleListening();
}

function showVoiceHelp() {
    if (voiceControl) {
        voiceControl.showHelp();
    }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', function() {
    voiceControl = new VoiceControl();
    
    // Ajouter raccourci clavier (Ctrl+M pour microphone)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'm') {
            e.preventDefault();
            toggleVoiceControl();
        }
    });
    
    console.log('🎤 Contrôle vocal initialisé');
});
