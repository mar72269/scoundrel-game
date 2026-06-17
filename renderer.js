/**
 * renderer.js
 * Handles all UI rendering and updates for the Scoundrel game.
 */

/**
 * Maps a card to its corresponding image path based on type and value
 * 
 * Hearts (potions): heart.jpg
 * Clubs (monsters): club-1 (2-5), club-2 (6-10), club-3 (J-A)
 * Spades (monsters): spade-1 (2-5), spade-2 (6-10), spade-3 (J-A)
 * Diamonds (weapons): diamond-1 (2-4), diamond-2 (5-7), diamond-3 (8-10)
 */
function getCardImagePath(card) {
    const assetPath = 'assets';

    if (card.type === 'POTION') {
        return `${assetPath}/heart.jpg`;
    }

    if (card.suit === SUITS.CLUB) {
        if (card.value <= 5) {
            return `${assetPath}/club-1.jpg`;
        } else if (card.value <= 10) {
            return `${assetPath}/club-2.jpg`;
        } else {
            return `${assetPath}/club-3.jpg`;
        }
    }

    if (card.suit === SUITS.SPADE) {
        if (card.value <= 5) {
            return `${assetPath}/spade-1.jpg`;
        } else if (card.value <= 10) {
            return `${assetPath}/spade-2.jpg`;
        } else {
            return `${assetPath}/spade-3.jpg`;
        }
    }

    if (card.suit === SUITS.DIAMOND) {
        if (card.value <= 4) {
            return `${assetPath}/diamond-1.jpg`;
        } else if (card.value <= 7) {
            return `${assetPath}/diamond-2.jpg`;
        } else {
            return `${assetPath}/diamond-3.jpg`;
        }
    }

    return null;
}

/**
 * Renders the current game state to the UI
 */
function renderGame(gameState) {
    renderHUD(gameState);
    renderRoom(gameState);
}

/**
 * Renders the HUD (Health, Weapon, Turn, Deck, Avoid button)
 */
function renderHUD(gameState) {
    // Health bar and value
    const healthPercent = (gameState.health / 20) * 100;
    const healthBar = document.getElementById('health-bar');
    healthBar.style.width = healthPercent + '%';
    healthBar.setAttribute('aria-valuenow', gameState.health);

    const healthValue = document.getElementById('health-value');
    healthValue.textContent = `${gameState.health}/20`;

    // Weapon panel
    const weaponValue = document.getElementById('weapon-value');
    const weaponLastDefeated = document.getElementById('weapon-last-defeated');

    if (gameState.equippedWeapon) {
        weaponValue.textContent = gameState.equippedWeapon.value;
        weaponLastDefeated.textContent = 
            gameState.weaponLastDefeated !== null 
                ? gameState.weaponLastDefeated 
                : '—';
    } else {
        weaponValue.textContent = '—';
        weaponLastDefeated.textContent = '—';
    }

    // Turn counter
    const turnCounter = document.getElementById('turn-counter');
    turnCounter.textContent = gameState.turn;

    // Deck count
    const deckCount = document.getElementById('deck-count');
    deckCount.textContent = gameState.deck.length;

    // Avoid button state
    const avoidBtn = document.getElementById('avoid-btn');
    const avoidIndicator = document.getElementById('avoid-indicator');
    const canAvoid = !gameState.avoidedLastTurn && gameState.deck.length > 0;
    avoidBtn.disabled = !canAvoid || gameState.gameOver;

    if (canAvoid) {
        avoidIndicator.classList.remove('unavailable');
        avoidIndicator.title = 'You can avoid this room';
    } else {
        avoidIndicator.classList.add('unavailable');
        avoidIndicator.title = 'Cannot avoid twice in a row';
    }
}

/**
 * Renders the room grid with 4 cards
 */
function renderRoom(gameState) {
    const roomGrid = document.getElementById('room-grid');
    roomGrid.innerHTML = '';

    gameState.room.forEach((card, index) => {
        const cardElement = createCardElement(card, index, gameState);
        roomGrid.appendChild(cardElement);
    });
}

/**
 * Creates a card DOM element
 */
function createCardElement(card, index, gameState) {
    const cardBtn = document.createElement('button');
    cardBtn.className = 'card';
    cardBtn.setAttribute('role', 'button');
    cardBtn.setAttribute('aria-label', getCardAriaLabel(card));

    // Add card type class for styling
    if (card.type === 'MONSTER') {
        cardBtn.classList.add('card-monster');
    } else if (card.type === 'WEAPON') {
        cardBtn.classList.add('card-weapon');
    } else if (card.type === 'POTION') {
        cardBtn.classList.add('card-potion');
    }

    // Set background image
    const imagePath = getCardImagePath(card);
    if (imagePath) {
        cardBtn.style.backgroundImage = `url(${imagePath})`;
        cardBtn.classList.add('card-with-image');
    }

    // Mark if card is carried from previous room
    if (gameState.carriedCardIndex === index) {
        cardBtn.classList.add('card-carried');
    }

    // Add flip animation
    cardBtn.classList.add('card-flip');

    // Display card value as overlay
    const valueOverlay = document.createElement('div');
    valueOverlay.className = 'card-value-overlay';
    valueOverlay.textContent = cardToString(card);
    cardBtn.appendChild(valueOverlay);

    // Determine if card can be selected
    const isResolved = gameState.resolvedCardIndices.has(index);
    const canSelect = !isResolved && !gameState.gameOver && gameState.room.length > 0;

    cardBtn.disabled = !canSelect;

    if (canSelect) {
        cardBtn.addEventListener('click', () => {
            window.gameController.selectCard(index);
        });
        cardBtn.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                window.gameController.selectCard(index);
            }
        });
    } else if (isResolved) {
        cardBtn.classList.add('card-resolved');
    }

    return cardBtn;
}

/**
 * Gets accessible label for a card
 */
function getCardAriaLabel(card) {
    let type = '';
    if (card.type === 'MONSTER') {
        type = `Monster worth ${card.value}`;
    } else if (card.type === 'WEAPON') {
        type = `Weapon with value ${card.value}`;
    } else if (card.type === 'POTION') {
        type = `Potion healing ${card.value} health`;
    }
    return `${cardToString(card)}: ${type}`;
}

/**
 * Adds a message to the action log
 */
function logAction(message, type = 'info') {
    const actionLog = document.getElementById('action-log');
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    
    actionLog.appendChild(entry);
    
    // Auto-scroll to bottom
    actionLog.scrollTop = actionLog.scrollHeight;
}

/**
 * Adds a turn separator to the action log
 */
function logTurnSeparator() {
    const actionLog = document.getElementById('action-log');
    
    const separator = document.createElement('div');
    separator.className = 'log-separator';
    
    actionLog.appendChild(separator);
    
    // Auto-scroll to bottom
    actionLog.scrollTop = actionLog.scrollHeight;
}

/**
 * Clears the action log
 */
function clearLog() {
    const actionLog = document.getElementById('action-log');
    actionLog.innerHTML = '';
}

/**
 * Shows the game over modal with score and message
 */
function showGameOverModal(gameState) {
    const modal = document.getElementById('game-over-modal');
    const title = document.getElementById('game-over-title');
    const message = document.getElementById('game-over-message');
    const scoreDisplay = document.getElementById('game-over-score');

    if (gameState.won) {
        title.textContent = '🎉 You Win!';
        message.textContent = `You cleared the dungeon and survived with ${gameState.health} health remaining.`;
    } else {
        title.textContent = '💀 You Lose';
        message.textContent = `Your health dropped to ${gameState.health}. The dungeon overcame you.`;
    }

    scoreDisplay.textContent = `Final Score: ${gameState.score}`;

    // If there is a defeating card, show it in the modal
    // Remove any previous displayed card
    const existing = modal.querySelector('.game-over-card-wrap');
    if (existing) existing.remove();

    if (!gameState.won && gameState.defeatingCard) {
        const wrap = document.createElement('div');
        wrap.className = 'game-over-card-wrap';
        const img = document.createElement('div');
        img.className = 'game-over-card';
        const imgPath = getCardImagePath(gameState.defeatingCard);
        if (imgPath) {
            img.style.backgroundImage = `url(${imgPath})`;
            img.style.backgroundSize = 'contain';
            img.style.backgroundPosition = 'center';
            img.style.backgroundRepeat = 'no-repeat';
        }

        const label = document.createElement('div');
        label.className = 'game-over-card-label';
        label.textContent = `Defeated by ${cardToString(gameState.defeatingCard)}`;

        wrap.appendChild(img);
        wrap.appendChild(label);
        modal.querySelector('.modal-content').insertBefore(wrap, modal.querySelector('.modal-buttons'));
    }

    modal.showModal();
}

/**
 * Shows the help/rules modal
 */
function showHelpModal() {
    const modal = document.getElementById('help-modal');
    modal.showModal();
}

/**
 * Closes any open modals
 */
function closeModals() {
    document.querySelectorAll('dialog[open]').forEach(modal => {
        modal.close();
    });
}

/**
 * Disables/enables room card buttons (for blocking interaction during animations)
 */
function setRoomInteractable(interactable) {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        if (!card.classList.contains('card-resolved')) {
            card.disabled = !interactable;
        }
    });
}

/**
 * Flashes a card element for visual feedback
 */
function flashCard(index) {
    const roomGrid = document.getElementById('room-grid');
    const cards = roomGrid.querySelectorAll('.card');
    if (cards[index]) {
        cards[index].style.animation = 'none';
        setTimeout(() => {
            cards[index].style.animation = '';
        }, 10);
    }
}

/**
 * Updates the game-over state visually
 */
function setGameOverState(gameState) {
    const avoidBtn = document.getElementById('avoid-btn');
    avoidBtn.disabled = true;
    
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.disabled = true;
    });
}

/**
 * Shows a temporary toast message
 */
function showToast(message, duration = 2000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: rgba(44, 62, 80, 0.9);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 999;
        animation: slideIn 300ms ease-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 300ms ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}
