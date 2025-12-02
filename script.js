// Slot Machine Logic with GSAP Animations - Vegas Style

// Symbol images for the slot machine (2x resolution for retina)
const symbols = [
    'images/symbols_gool_hv1.png',      // Crown (high value)
    'images/symbols_gool_hv_2.png',     // Ring (high value)
    'images/symbols_gool_hv3.png',      // Globe (high value)
    'images/symbols_gool_hv4.png',      // Chalice (high value)
    'images/symbols_gool_wild_win.png', // Wild/Fire symbol
    'images/symbols_gool_lv_1_orange.png',  // Orange gem
    'images/symbols_gool_lv_2_purple.png',  // Purple gem
    'images/symbols_gool_lv_3_yellow.png',  // Yellow gem
    'images/symbols_gool_lv_4_green.png',   // Green gem
    'images/symbols_gool_lv_5_blue.png'     // Blue gem
];

// Winning combination - lots of crowns (gool_hv1)
const winningSymbols = [
    ['images/symbols_gool_lv_4_green.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_lv_5_blue.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_wild_win.png', 'images/symbols_gool_hv1.png'],
    ['images/symbols_gool_lv_3_yellow.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_hv1.png'],
    ['images/symbols_gool_hv1.png', 'images/symbols_gool_hv3.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_lv_2_purple.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_lv_3_yellow.png'],
    ['images/symbols_gool_hv1.png', 'images/symbols_gool_lv_1_orange.png', 'images/symbols_gool_hv1.png', 'images/symbols_gool_lv_5_blue.png', 'images/symbols_gool_wild_win.png', 'images/symbols_gool_hv_2.png']
];

// DOM Elements
const spinButton = document.getElementById('spinButton');
const popupOverlay = document.getElementById('popupOverlay');
const reelColumns = document.querySelectorAll('.reel-column');

let isSpinning = false;
const SYMBOL_HEIGHT = 59;
const VISIBLE_SYMBOLS = 4;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupSpinButton();
    preloadImages();
});

// Preload all symbol images
function preloadImages() {
    symbols.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Setup spin button click handler
function setupSpinButton() {
    spinButton.addEventListener('click', startSpin);
}

// Get random symbol
function getRandomSymbol() {
    return symbols[Math.floor(Math.random() * symbols.length)];
}

// Create symbol element
function createSymbolElement(src) {
    const wrapper = document.createElement('div');
    wrapper.className = 'symbol-wrapper';
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'symbol';
    wrapper.appendChild(img);
    return wrapper;
}

// Start the spin animation
async function startSpin() {
    if (isSpinning) return;
    isSpinning = true;
    
    // Add spinning class to button
    spinButton.classList.add('spinning');
    spinButton.disabled = true;

    // Clear winning effects
    document.querySelectorAll('.symbol-wrapper.winning').forEach(el => {
        el.classList.remove('winning');
    });

    // Spin each column with staggered timing (Vegas style)
    const spinPromises = [];
    
    reelColumns.forEach((column, columnIndex) => {
        spinPromises.push(spinColumnVegas(column, columnIndex));
    });

    await Promise.all(spinPromises);

    // Stop button animation
    spinButton.classList.remove('spinning');
    
    // Show winning animation
    await showWinAnimation();
    
    // Show popup after a short delay
    setTimeout(() => {
        showPopup();
    }, 800);

    isSpinning = false;
    spinButton.disabled = false;
}

// Vegas-style spin - continuous vertical scroll with blur effect
function spinColumnVegas(column, columnIndex) {
    return new Promise((resolve) => {
        const strip = column.querySelector('.reel-strip');
        const totalSpinSymbols = 25 + columnIndex * 6; // More symbols = longer spin
        const spinDuration = 1.8 + columnIndex * 0.35; // Stagger stop times
        
        // Get current symbols
        const currentSymbols = Array.from(strip.querySelectorAll('.symbol-wrapper')).map(wrapper => {
            const img = wrapper.querySelector('img');
            return img ? img.src : getRandomSymbol();
        });

        // Build the spin strip
        // Start with current visible symbols at the top
        const allSymbols = [...currentSymbols];
        
        // Add random spinning symbols
        for (let i = 0; i < totalSpinSymbols; i++) {
            allSymbols.push(getRandomSymbol());
        }
        
        // Add winning symbols at the very end
        for (let row = 0; row < VISIBLE_SYMBOLS; row++) {
            allSymbols.push(winningSymbols[row][columnIndex]);
        }

        // Clear and rebuild the strip
        strip.innerHTML = '';
        gsap.set(strip, { y: 0 });
        
        allSymbols.forEach(src => {
            strip.appendChild(createSymbolElement(src));
        });

        // Calculate scroll distance (scroll to show winning symbols at the end)
        const scrollDistance = (allSymbols.length - VISIBLE_SYMBOLS) * SYMBOL_HEIGHT;

        // Create the Vegas-style spin animation
        const tl = gsap.timeline({
            onComplete: () => {
                // Remove blur
                strip.style.filter = 'none';
                resolve();
            }
        });

        // Acceleration phase
        tl.to(strip, {
            y: -SYMBOL_HEIGHT * 4,
            duration: 0.25,
            ease: "power1.in"
        });

        // Fast spinning phase (constant speed with blur)
        tl.to(strip, {
            y: -(scrollDistance - SYMBOL_HEIGHT * 6),
            duration: spinDuration * 0.5,
            ease: "none",
            onStart: function() {
                strip.style.filter = 'blur(1px)';
            }
        });

        // Deceleration phase - smooth slowdown
        tl.to(strip, {
            y: -scrollDistance,
            duration: spinDuration * 0.5,
            ease: "power3.out",
            onStart: function() {
                strip.style.filter = 'none';
            }
        });
    });
}

// Show winning animation
function showWinAnimation() {
    return new Promise((resolve) => {
        // Find all crown symbols and make them glow - all at once
        const allSymbols = document.querySelectorAll('.reel-strip .symbol-wrapper');
        const winningWrappers = [];
        
        allSymbols.forEach((wrapper) => {
            const img = wrapper.querySelector('img');
            if (img && img.src.includes('gool_hv1')) {
                winningWrappers.push(wrapper);
            }
        });

        // Highlight all winning symbols simultaneously
        winningWrappers.forEach((wrapper) => {
            wrapper.classList.add('winning');
            
            // Add a pop effect
            gsap.fromTo(wrapper, 
                { scale: 1 },
                { 
                    scale: 1.15, 
                    duration: 0.2, 
                    yoyo: true, 
                    repeat: 1,
                    ease: "power2.out"
                }
            );
        });

        // Wait for highlights to be visible
        setTimeout(resolve, 600);
    });
}

// Show the popup
function showPopup() {
    popupOverlay.classList.add('active');
    
    // Get elements
    const content = popupOverlay.querySelector('.popup-content');
    const bonusAmount = popupOverlay.querySelector('.bonus-amount');
    const ctaButtonContainer = popupOverlay.querySelector('.cta-button-container');
    const ctaButton = popupOverlay.querySelector('.cta-button');
    const buttonFlare = popupOverlay.querySelector('.button-flare');
    
    // Hide button container initially
    gsap.set(ctaButtonContainer, { y: 30, opacity: 0 });
    
    // Animate popup content
    gsap.fromTo(content, 
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" }
    );

    // Animate bonus amount
    gsap.fromTo(bonusAmount,
        { scale: 0, rotation: -10 },
        { 
            scale: 1, 
            rotation: 0, 
            duration: 0.6, 
            delay: 0.3,
            ease: "elastic.out(1, 0.5)"
        }
    );

    // Animate CTA button container (button + flare together)
    gsap.to(ctaButtonContainer, {
        y: 0, 
        opacity: 1, 
        duration: 0.5, 
        delay: 0.6,
        ease: "back.out(1.5)",
        onComplete: () => {
            // Add continuous pulse to CTA button
            gsap.to(ctaButton, {
                scale: 1.05,
                duration: 0.8,
                repeat: -1,
                yoyo: true,
                ease: "power1.inOut"
            });
        }
    });
}

// Close popup (optional - can be triggered by clicking outside)
popupOverlay.addEventListener('click', (e) => {
    if (e.target === popupOverlay) {
        hidePopup();
    }
});

function hidePopup() {
    const content = popupOverlay.querySelector('.popup-content');
    
    gsap.to(content, {
        scale: 0.8,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
            popupOverlay.classList.remove('active');
            gsap.set(content, { scale: 1, opacity: 1 });
        }
    });
}
