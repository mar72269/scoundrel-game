/**
 * game.js
 * Main game logic and state management for Scoundrel.
 */

/**
 * Game state object structure
 */
class GameState {
    constructor() {
        this.deck = [];
        this.discardPile = [];
        this.room = [];
        this.health = 20;
        this.equippedWeapon = null;
        this.weaponLastDefeated = null;
        this.weaponStack = []; // Monsters defeated by current weapon
        this.turn = 1;
        this.avoidedLastTurn = false;
        this.potionUsedThisTurn = false;
        this.carriedCardIndex = null; // Index of the 4th card carried to next room
        this.resolvedCardIndices = new Set(); // Indices of cards already resolved this turn
        this.gameOver = false;
        this.won = false;
        this.score = 0;
        this.seed = null;
        this.defeatingCard = null; // card that caused player defeat
    }

    /**
     * Serializes the game state for localStorage
     */
    serialize() {
        return {
            deck: this.deck,
            discardPile: this.discardPile,
            room: this.room,
            health: this.health,
            equippedWeapon: this.equippedWeapon,
            weaponLastDefeated: this.weaponLastDefeated,
            weaponStack: this.weaponStack,
            turn: this.turn,
            avoidedLastTurn: this.avoidedLastTurn,
            potionUsedThisTurn: this.potionUsedThisTurn,
            carriedCardIndex: this.carriedCardIndex,
            resolvedCardIndices: Array.from(this.resolvedCardIndices),
            gameOver: this.gameOver,
            won: this.won,
            score: this.score,
            seed: this.seed
            ,defeatingCard: this.defeatingCard
        };
    }

    /**
     * Deserializes from localStorage
     */
    static deserialize(data) {
        const state = new GameState();
        Object.assign(state, data);
        state.resolvedCardIndices = new Set(data.resolvedCardIndices);
        state.defeatingCard = data.defeatingCard || null;
        return state;
    }
}

/**
 * Game controller manages the main game flow
 */
class ScoundrelGame {
    constructor() {
        this.gameState = new GameState();
        this.setupEventListeners();
        this.loadOrStartNewGame();
    }

    setupEventListeners() {
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restart());
        document.getElementById('avoid-btn').addEventListener('click', () => this.avoidRoom());
        document.getElementById('help-btn').addEventListener('click', () => showHelpModal());
        
        const closeHelpBtns = document.querySelectorAll('#close-help-btn, #close-help-footer-btn');
        closeHelpBtns.forEach(btn => {
            btn.addEventListener('click', () => closeModals());
        });

        document.getElementById('play-again-btn').addEventListener('click', () => this.newGame());

        // Close modal on backdrop click (for <dialog>)
        const helpModal = document.getElementById('help-modal');
        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) helpModal.close();
        });

        const gameOverModal = document.getElementById('game-over-modal');
        gameOverModal.addEventListener('click', (e) => {
            if (e.target === gameOverModal) gameOverModal.close();
        });

        // Menu toggle button (mobile)
        const menuToggleBtn = document.getElementById('menu-toggle-btn');
        if (menuToggleBtn) {
            menuToggleBtn.addEventListener('click', () => {
                const controlsSection = document.getElementById('controls-section');
                const isVisible = controlsSection.classList.toggle('controls-visible');
                menuToggleBtn.setAttribute('aria-expanded', isVisible);
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'n' || e.key === 'N') this.newGame();
            if (e.key === '?') showHelpModal();
        });
    }

    /**
     * Loads saved game from localStorage or starts a new one
     */
    loadOrStartNewGame() {
        const saved = localStorage.getItem('scoundrelGameState');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.gameState = GameState.deserialize(data);
            } catch (e) {
                console.warn('Failed to load saved game', e);
                this.newGame();
            }
        } else {
            this.newGame();
        }
        this.render();
    }

    /**
     * Starts a completely new game
     */
    newGame() {
        closeModals();
        this.gameState = new GameState();
        
        // Create and shuffle deck
        this.gameState.deck = createDeck();
        shuffleDeck(this.gameState.deck);
        
        clearLog();
        logAction('New game started. Drawing first room...', 'info');
        
        this.drawRoom();
        this.saveGame();
        this.render();
    }

    /**
     * Restarts the last game from the saved state
     */
    restart() {
        closeModals();
        const saved = localStorage.getItem('scoundrelGameState');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.gameState = GameState.deserialize(data);
                clearLog();
                logAction('Game restarted from last save.', 'info');
                this.saveGame();
                this.render();
            } catch (e) {
                console.warn('Failed to restart game', e);
                this.newGame();
            }
        } else {
            this.newGame();
        }
    }

    /**
     * Draws cards to fill the room to 4 cards
     * Handles carrying the 4th card from the previous room
     */
    drawRoom() {
        // Reset room-specific state
        this.gameState.room = [];
        this.gameState.resolvedCardIndices.clear();
        this.gameState.potionUsedThisTurn = false;

        // If there's a carried card from previous room, add it first
        if (this.gameState.carriedCardIndex !== null) {
            // This would be the last card from the previous room
            // For now, we handle this differently in faceRoom
            this.gameState.carriedCardIndex = null;
        }

        // Draw cards until we have 4 or deck is empty
        while (this.gameState.room.length < 4 && this.gameState.deck.length > 0) {
            const card = this.gameState.deck.shift();
            this.gameState.room.push(card);
        }

        // Add separator for new turn (not on first turn)
        if (this.gameState.turn > 1) {
            logTurnSeparator();
        }

        logAction(`Turn ${this.gameState.turn}: Drawn ${this.gameState.room.length} card(s).`, 'info');

        // Check if game is over (deck empty and room cleared)
        if (this.gameState.room.length === 0 && this.gameState.deck.length === 0) {
            this.endGameWin();
        }
    }

    /**
     * Player chooses to avoid the room
     */
    avoidRoom() {
        if (this.gameState.avoidedLastTurn) {
            logAction('Cannot avoid twice in a row!', 'damage');
            return;
        }

        if (this.gameState.gameOver) {
            return;
        }

        logAction(`Avoided room. Cards returned to bottom of deck.`, 'info');

        // Put all room cards on bottom of deck in order
        this.gameState.deck.push(...this.gameState.room);
        
        // Clear selected cards and reset room state
        this.gameState.resolvedCardIndices.clear();
        this.gameState.room = [];
        this.gameState.potionUsedThisTurn = false;
        
        this.gameState.avoidedLastTurn = true;
        this.gameState.turn++;
        this.gameState.carriedCardIndex = null;

        this.drawRoom();
        this.saveGame();
        this.render();
    }

    /**
     * Player chooses to face the room and resolve a card
     */
    selectCard(index) {
        if (this.gameState.resolvedCardIndices.has(index)) {
            return; // Card already resolved
        }

        if (this.gameState.gameOver) {
            return;
        }

        const card = this.gameState.room[index];
        this.resolveCard(card, index);

        // Check if room is done (3 cards resolved)
        const resolvedCount = this.gameState.resolvedCardIndices.size;
        if (resolvedCount === 3) {
            this.completeRoom();
        }

        this.saveGame();
        this.render();
    }

    /**
     * Resolves a single card
     */
    resolveCard(card, index) {
        if (card.type === 'MONSTER') {
            this.resolveMonster(card, index);
        } else if (card.type === 'WEAPON') {
            this.resolveWeapon(card, index);
        } else if (card.type === 'POTION') {
            this.resolvePotion(card, index);
        }

        this.gameState.resolvedCardIndices.add(index);
    }

    /**
     * Resolves a monster card
     * 
     * Logic:
     * - If no weapon: take full damage
     * - With weapon: damage = monster value - weapon value (min 0)
     * - If defeated (damage <= 0): stack on weapon, update lastDefeated
     * - Weapon can only attack monsters with value <= lastDefeated (non-increasing rule)
     * 
     * Example worked through:
     * - Equip ♦5 and defeat ♣5 (lastDefeated = 5)
     * - ♣4 arrives: damage = 4 - 5 = -1 (defeated, still can use)
     * - ♣7 arrives: cannot use weapon (7 > 5), must take 7 damage bare-handed
     * - ♣5 arrives: can use (5 == 5), defeat with 0 damage (lastDefeated stays 5)
     */
    resolveMonster(card, index) {
        if (!this.gameState.equippedWeapon) {
            // No weapon: take full damage
            const damage = card.value;
            this.gameState.health -= damage;
            logAction(`Took ${damage} damage from ${cardToString(card)} (bare-handed).`, 'damage');
        } else {
            // Has weapon: check if can use against this monster
            const canUseWeapon = 
                this.gameState.weaponLastDefeated === null ||
                card.value <= this.gameState.weaponLastDefeated;

            if (canUseWeapon) {
                const damage = Math.max(0, card.value - this.gameState.equippedWeapon.value);
                this.gameState.health -= damage;

                if (damage <= 0) {
                    // Defeated the monster
                    this.gameState.weaponStack.push(card);
                    this.gameState.weaponLastDefeated = card.value;
                    logAction(`Defeated ${cardToString(card)} with ${cardToString(this.gameState.equippedWeapon)}.`, 'heal');
                } else {
                    // Monster still dealt damage
                    logAction(`Took ${damage} damage from ${cardToString(card)}.`, 'damage');
                    this.gameState.weaponStack.push(card);
                }
            } else {
                // Cannot use weapon (monster value > lastDefeated)
                // Must take full damage bare-handed
                const damage = card.value;
                this.gameState.health -= damage;
                logAction(`Cannot use ${cardToString(this.gameState.equippedWeapon)} against ${cardToString(card)} (exceeds sequence). Took ${damage} damage.`, 'damage');
            }
        }

        // Check if dead
        if (this.gameState.health <= 0) {
            // Record the card that defeated the player for display
            this.gameState.defeatingCard = card;
            this.endGameLoss();
        }
    }

    /**
     * Resolves a weapon card
     * Equips immediately, discarding old weapon and its stack
     */
    resolveWeapon(card, index) {
        if (this.gameState.equippedWeapon) {
            logAction(`Unequipped ${cardToString(this.gameState.equippedWeapon)}.`, 'info');
        }

        this.gameState.equippedWeapon = card;
        this.gameState.weaponStack = [];
        this.gameState.weaponLastDefeated = null;

        logAction(`Equipped ${cardToString(card)}.`, 'heal');
    }

    /**
     * Resolves a potion card
     * Heals by its value, capped at 20
     * Only 1 potion per room; extras are discarded
     */
    resolvePotion(card, index) {
        if (this.gameState.potionUsedThisTurn) {
            logAction(`Only 1 potion per room. ${cardToString(card)} discarded.`, 'info');
            return;
        }

        const oldHealth = this.gameState.health;
        this.gameState.health = Math.min(20, this.gameState.health + card.value);
        const healed = this.gameState.health - oldHealth;

        this.gameState.potionUsedThisTurn = true;
        logAction(`Used ${cardToString(card)}, healed ${healed} health.`, 'heal');
    }

    /**
     * Completes the current room
     * The 4th unresolved card carries to the next room
     */
    completeRoom() {
        // Find the unresolved (4th) card
        let carriedIndex = null;
        for (let i = 0; i < this.gameState.room.length; i++) {
            if (!this.gameState.resolvedCardIndices.has(i)) {
                carriedIndex = i;
                break;
            }
        }

        if (carriedIndex !== null) {
            const carriedCard = this.gameState.room[carriedIndex];
            logAction(`${cardToString(carriedCard)} carried to next room.`, 'info');
        }

        this.gameState.avoidedLastTurn = false;
        this.gameState.turn++;
        this.gameState.carriedCardIndex = carriedIndex;

        // Move resolved cards to discard pile
        this.gameState.resolvedCardIndices.forEach(i => {
            if (i !== carriedIndex) {
                this.gameState.discardPile.push(this.gameState.room[i]);
            }
        });

        // If carried card exists, keep it for next room
        if (carriedIndex !== null) {
            const carried = this.gameState.room[carriedIndex];
            this.gameState.room = [carried];
        } else {
            this.gameState.room = [];
        }

        this.drawRoom();
    }

    /**
     * Ends the game with a win
     */
    endGameWin() {
        this.gameState.gameOver = true;
        this.gameState.won = true;
        this.gameState.score = this.gameState.health;

        logAction(`🎉 You won! Cleared the dungeon. Final score: ${this.gameState.score}`, 'heal');

        setGameOverState(this.gameState);
        this.saveGame();
        this.render();

        setTimeout(() => showGameOverModal(this.gameState), 500);
    }

    /**
     * Ends the game with a loss
     */
    endGameLoss() {
        this.gameState.gameOver = true;
        this.gameState.won = false;

        // Score = negative sum of remaining monster values
        let monsterSum = 0;
        this.gameState.deck.forEach(card => {
            if (card.type === 'MONSTER') {
                monsterSum += card.value;
            }
        });

        this.gameState.score = -monsterSum;

        logAction(`💀 Game Over. Health: ${this.gameState.health}. Final score: ${this.gameState.score}`, 'damage');

        setGameOverState(this.gameState);
        this.saveGame();
        this.render();

        setTimeout(() => showGameOverModal(this.gameState), 500);
    }

    /**
     * Saves game state to localStorage
     */
    saveGame() {
        try {
            localStorage.setItem('scoundrelGameState', JSON.stringify(this.gameState.serialize()));
        } catch (e) {
            console.warn('Failed to save game state', e);
        }
    }

    /**
     * Renders the entire game UI
     */
    render() {
        renderGame(this.gameState);
    }
}

/**
 * Initialize the game controller globally
 */
window.gameController = new ScoundrelGame();
