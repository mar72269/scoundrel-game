/**
 * deck.js
 * Handles deck setup, card creation, and shuffling logic for Scoundrel.
 */

/**
 * Card suits and ranks
 */
const SUITS = {
    CLUB: '♣',
    SPADE: '♠',
    DIAMOND: '♦',
    HEART: '♥'
};

const RANKS = {
    2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10,
    J: 11, Q: 12, K: 13, A: 14
};

/**
 * Determines the type of a card (MONSTER, WEAPON, or POTION)
 */
function getCardType(card) {
    if (card.suit === SUITS.CLUB || card.suit === SUITS.SPADE) {
        return 'MONSTER';
    }
    if (card.suit === SUITS.DIAMOND) {
        return 'WEAPON';
    }
    if (card.suit === SUITS.HEART) {
        return 'POTION';
    }
    return null;
}

/**
 * Creates the initial 44-card Scoundrel deck.
 * 
 * Starting with a standard 52-card deck, remove:
 * - Jokers (not in standard deck)
 * - Red face cards: J♥, Q♥, K♥, J♦, Q♦, K♦
 * - Red Aces: A♥, A♦
 * 
 * Remaining 44 cards:
 * - 26 Monsters: all ♣ and ♠ (2–10, J, Q, K, A)
 * - 9 Weapons: ♦ 2–10
 * - 9 Potions: ♥ 2–10
 */
function createDeck() {
    const deck = [];

    // Add all clubs (♣) and spades (♠) as monsters: 2–10, J, Q, K, A
    [SUITS.CLUB, SUITS.SPADE].forEach(suit => {
        Object.entries(RANKS).forEach(([rankName, value]) => {
            deck.push({
                suit,
                rank: rankName,
                value,
                type: 'MONSTER'
            });
        });
    });

    // Add diamonds (♦) 2–10 as weapons
    [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(value => {
        deck.push({
            suit: SUITS.DIAMOND,
            rank: value.toString(),
            value,
            type: 'WEAPON'
        });
    });

    // Add hearts (♥) 2–10 as potions
    [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(value => {
        deck.push({
            suit: SUITS.HEART,
            rank: value.toString(),
            value,
            type: 'POTION'
        });
    });

    return deck;
}

/**
 * Fisher–Yates shuffle algorithm
 * Shuffles the deck in-place using a seeded random generator if provided.
 * 
 * @param {Array} deck - The deck to shuffle
 * @param {number} seed - Optional seed for reproducible shuffles
 */
function shuffleDeck(deck, seed = null) {
    // Use seeded RNG if seed is provided, otherwise Math.random()
    const random = seed !== null ? seededRandom(seed) : () => Math.random();

    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

/**
 * Simple seeded random number generator (Linear Congruential Generator)
 * Returns a function that generates pseudo-random numbers between 0 and 1.
 * 
 * @param {number} seed - The seed value
 * @returns {Function} A function that returns values in [0, 1)
 */
function seededRandom(seed) {
    let currentSeed = seed % 2147483647;
    if (currentSeed <= 0) currentSeed += 2147483646;

    return function () {
        currentSeed = (currentSeed * 16807) % 2147483647;
        return (currentSeed - 1) / 2147483646;
    };
}

/**
 * Converts a card object to a human-readable string
 * Examples: "♣5", "♦10", "♥2"
 */
function cardToString(card) {
    return `${card.suit}${card.rank}`;
}

/**
 * Checks if a card is a monster
 */
function isMonster(card) {
    return card.type === 'MONSTER';
}

/**
 * Checks if a card is a weapon
 */
function isWeapon(card) {
    return card.type === 'WEAPON';
}

/**
 * Checks if a card is a potion
 */
function isPotion(card) {
    return card.type === 'POTION';
}
