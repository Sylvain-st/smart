/**
 * 🎨 Améliorations du Thème - Animations et Interactions
 * Script pour compléter les améliorations CSS avec des interactions JavaScript
 */

// Variables globales pour le thème
let themeConfig = {
    animations: {
        enabled: true,
        speed: 1.0,
        particles: true
    },
    colors: {
        primary: '#3b82f6',
        secondary: '#8b5cf6',
        accent: '#ec4899'
    }
};

// Initialisation des améliorations du thème
document.addEventListener('DOMContentLoaded', function() {
    initializeThemeEnhancements();
    setupParticleEffects();
    setupMicroInteractions();
    setupDynamicGradients();
    setupVoiceIndicatorAnimations();
});

/**
 * Initialisation des améliorations du thème
 */
function initializeThemeEnhancements() {
    console.log('🎨 Initialisation du thème amélioré...');
    
    // Ajouter des classes d'animation aux éléments dynamiques
    addAnimationClasses();
    
    // Configurer les transitions fluides
    setupSmoothTransitions();
    
    // Initialiser les effets de survol avancés
    setupAdvancedHoverEffects();
}

/**
 * Ajouter des classes d'animation aux éléments
 */
function addAnimationClasses() {
    // Cartes de statistiques
    const statsCards = document.querySelectorAll('.glass-effect');
    statsCards.forEach((card, index) => {
        card.classList.add('slide-in');
        card.style.animationDelay = `${index * 0.2}s`;
    });
    
    // Boutons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.classList.add('btn-enhanced');
    });
    
    // Éléments avec des données dynamiques
    const dynamicElements = document.querySelectorAll('[id$="-status"], [id$="-count"], [id$="-level"]');
    dynamicElements.forEach(element => {
        element.classList.add('pulse-on-update');
    });
}

/**
 * Configurer les transitions fluides
 */
function setupSmoothTransitions() {
    const style = document.createElement('style');
    style.textContent = `
        .btn-enhanced {
            position: relative;
            overflow: hidden;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .btn-enhanced::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: translate(-50%, -50%);
            transition: width 0.6s, height 0.6s;
        }
        
        .btn-enhanced:active::before {
            width: 300px;
            height: 300px;
        }
        
        .pulse-on-update {
            transition: all 0.3s ease;
        }
        
        .pulse-on-update.updated {
            animation: update-pulse 0.6s ease;
        }
        
        @keyframes update-pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); background-color: rgba(59, 130, 246, 0.3); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
}

/**
 * Effets de particules en arrière-plan
 */
function setupParticleEffects() {
    if (!themeConfig.animations.particles) return;
    
    const particleContainer = document.createElement('div');
    particleContainer.id = 'particles-container';
    particleContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        overflow: hidden;
    `;
    
    document.body.appendChild(particleContainer);
    
    // Créer des particules
    for (let i = 0; i < 50; i++) {
        createParticle(particleContainer);
    }
}

/**
 * Créer une particule individuelle
 */
function createParticle(container) {
    const particle = document.createElement('div');
    const size = Math.random() * 4 + 1;
    const duration = Math.random() * 20 + 10;
    const delay = Math.random() * 5;
    
    particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.6), rgba(139, 92, 246, 0.6));
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: float-particle ${duration}s linear infinite;
        animation-delay: ${delay}s;
        opacity: 0.6;
    `;
    
    container.appendChild(particle);
}

/**
 * Animation des particules flottantes
 */
const particleStyle = document.createElement('style');
particleStyle.textContent = `
    @keyframes float-particle {
        0% {
            transform: translateY(100vh) translateX(0) scale(0);
            opacity: 0;
        }
        10% {
            opacity: 0.6;
        }
        90% {
            opacity: 0.6;
        }
        100% {
            transform: translateY(-100vh) translateX(100px) scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(particleStyle);

/**
 * Configurer les micro-interactions
 */
function setupMicroInteractions() {
    // Effet de ripple sur les clics
    document.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            createRippleEffect(e);
        }
    });
    
    // Animations au survol des cartes
    const cards = document.querySelectorAll('.glass-effect');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

/**
 * Créer un effet ripple au clic
 */
function createRippleEffect(e) {
    const button = e.target.tagName === 'BUTTON' ? e.target : e.target.closest('button');
    if (!button) return;
    
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

/**
 * Animation ripple
 */
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

/**
 * Configurer les gradients dynamiques (DÉSACTIVÉ)
 */
function setupDynamicGradients() {
    // Garder le gradient fixe - pas de changement automatique
    console.log('🎨 Gradient fixe maintenu - pas de changement automatique');
    
    // Optionnel : permettre le changement manuel si souhaité
    // window.changeGradientManually = function() {
    //     const gradients = [...];
    //     // logique de changement manuel
    // };
}

/**
 * Configurer les animations de l'indicateur vocal
 */
function setupVoiceIndicatorAnimations() {
    const voiceIndicator = document.getElementById('voice-indicator');
    if (!voiceIndicator) return;
    
    // Observer les changements d'état
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.attributeName === 'class') {
                updateVoiceIndicatorAnimation(voiceIndicator);
            }
        });
    });
    
    observer.observe(voiceIndicator, { attributes: true });
}

/**
 * Mettre à jour l'animation de l'indicateur vocal
 */
function updateVoiceIndicatorAnimation(indicator) {
    if (indicator.classList.contains('active')) {
        indicator.style.animation = 'voice-pulse 1.5s ease-in-out infinite';
        indicator.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.8)';
    } else {
        indicator.style.animation = 'none';
        indicator.style.boxShadow = 'none';
    }
}

/**
 * Animation vocale personnalisée
 */
const voiceStyle = document.createElement('style');
voiceStyle.textContent = `
    @keyframes voice-pulse {
        0%, 100% { 
            transform: scale(1); 
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
        }
        50% { 
            transform: scale(1.2); 
            background: linear-gradient(135deg, #8b5cf6, #ec4899);
        }
    }
`;
document.head.appendChild(voiceStyle);

/**
 * Effets de survol avancés
 */
function setupAdvancedHoverEffects() {
    const hoverStyle = document.createElement('style');
    hoverStyle.textContent = `
        .glass-effect {
            position: relative;
            overflow: hidden;
        }
        
        .glass-effect::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
            transform: rotate(45deg);
            transition: all 0.5s ease;
            opacity: 0;
        }
        
        .glass-effect:hover::before {
            animation: shimmer-hover 0.5s ease;
        }
        
        @keyframes shimmer-hover {
            0% {
                transform: translateX(-100%) translateY(-100%) rotate(45deg);
                opacity: 0;
            }
            50% {
                opacity: 1;
            }
            100% {
                transform: translateX(100%) translateY(100%) rotate(45deg);
                opacity: 0;
            }
        }
        
        .device-card {
            transform-style: preserve-3d;
            transition: transform 0.3s ease;
        }
        
        .device-card:hover {
            transform: translateY(-8px) rotateX(5deg);
        }
    `;
    document.head.appendChild(hoverStyle);
}

/**
 * Mettre à jour les éléments avec des animations
 */
function animateElementUpdate(elementId, newValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    // Ajouter la classe d'animation
    element.classList.add('updated');
    
    // Mettre à jour la valeur
    if (element.tagName === 'SPAN' || element.tagName === 'DIV') {
        element.textContent = newValue;
    }
    
    // Retirer la classe après l'animation
    setTimeout(() => {
        element.classList.remove('updated');
    }, 600);
}

/**
 * Basculer les animations
 */
function toggleAnimations() {
    themeConfig.animations.enabled = !themeConfig.animations.enabled;
    
    const particles = document.getElementById('particles-container');
    if (particles) {
        particles.style.display = themeConfig.animations.enabled ? 'block' : 'none';
    }
    
    // Afficher une notification
    showNotification(
        themeConfig.animations.enabled ? 'Animations activées' : 'Animations désactivées',
        'info'
    );
}

/**
 * Afficher une notification stylisée
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slide-in-right 0.3s ease;
        background: ${type === 'info' ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 
                     type === 'success' ? 'linear-gradient(135deg, #10b981, #34d399)' :
                     type === 'warning' ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' :
                     'linear-gradient(135deg, #ef4444, #f87171)'};
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slide-out-right 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Exporter les fonctions pour une utilisation globale
window.themeEnhancements = {
    animateElementUpdate,
    toggleAnimations,
    showNotification,
    createRippleEffect
};

console.log('🎨 Thème amélioré chargé avec succès !');
