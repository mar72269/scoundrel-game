# Scoundrel — Solo Card Game

A production-quality, fully playable implementation of **Scoundrel**, a solo dungeon-crawl card game, built with vanilla HTML, CSS, and JavaScript.

## 🎮 Game Overview

**Scoundrel** is a roguelike solo card game where you battle through a deck of monsters using weapons and potions. Your goal is to **clear the dungeon** while managing limited health and resources.

### Key Stats
- **Starting Health:** 20
- **Deck Size:** 44 cards (26 monsters, 9 weapons, 9 potions)
- **Win Condition:** Clear all cards from the deck
- **Lose Condition:** Health drops to 0 or below

### Scoring
- **Win:** Your final score = remaining health
- **Loss:** Your final score = −(sum of remaining monster values)

---

## 📋 Rules

### Room & Turn Structure

1. **Draw a Room:** At the start of your turn, draw cards until 4 are visible.
2. **Choose:** Either **Avoid** or **Face** the room.

#### Avoid
- Place all 4 cards on the **bottom of the deck in order**
- Penalty: **Cannot avoid twice in a row**

#### Face
- Resolve exactly **3 of the 4 cards** (you choose which and in what order)
- The **4th card** automatically carries into your next room

---

### Resolving Cards

#### 🖤 Monster (♣ or ♠)

**Bare-handed (no weapon):**
- Take damage = monster's value

**With a weapon:**
- Damage = monster value − weapon value (minimum 0)
- If damaged ≤ 0: Monster is **defeated**, stack it on your weapon
- Cannot use a weapon against monsters whose value **exceeds the last defeated monster's value** (the **non-increasing rule**)

**Non-Increasing Weapon Rule Explained:**
> Once you equip a weapon and defeat a monster with it, you can only use that weapon against monsters of equal or lower value.
>
> **Example:**
> - Equip ♦5. Face ♣5 (you win, ♣5 is stacked, last-defeated = 5).
> - Next, ♣7 arrives: You cannot use ♦5 (7 > 5). Must face bare-handed and take 7 damage.
> - ♣3 arrives: You can use ♦5 (3 ≤ 5). Win with 2 damage (3 − 5 = -2, capped to 0).
> - ♣5 arrives again: You can use ♦5 (5 ≤ 5). Win with 0 damage. Last-defeated stays 5.

#### 💜 Potion (♥)

- Heal by its value, capped at 20 health
- **Restriction:** Only 1 potion per room
- Extra potions are discarded without effect

#### ⬜ Weapon (♦)

- **Equip immediately**
- Discard your old weapon and all monsters stacked on it
- Reset the non-increasing sequence (last-defeated = null until you defeat a monster)

---

### Deck Composition

The 44-card deck consists of:

| Type | Suit | Count | Values |
|------|------|-------|--------|
| **Monsters** | ♣, ♠ | 26 | 2–10, J(11), Q(12), K(13), A(14) |
| **Weapons** | ♦ | 9 | 2–10 |
| **Potions** | ♥ | 9 | 2–10 |

---

## 🚀 How to Run

1. **Open in a browser:**
   ```bash
   # Simply open index.html in any modern web browser
   open index.html
   ```
   
   Or start a simple local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   
   # Node.js (if installed)
   npx http-server
   ```

2. **Play:** Click **New Game** to start a fresh dungeon.

3. **Restart:** Use **Restart** to reload your last saved game.

4. **Rules:** Click **Rules** to review the full rule set.

---

## 📁 File Responsibilities

### `index.html`
- Defines the DOM structure
- HUD (health, weapon, turn counter, deck count)
- Room grid for 4 cards
- Action log for game events
- Modals for rules and game-over screens
- Buttons for game controls

### `styles.css`
- **Responsive layout** using CSS Grid
- **CSS custom properties** (variables) for theming
- **Card styling** by type (monster, weapon, potion)
- **Animations:** flip cards, smooth transitions, slide-in effects
- **Accessibility:** focus styles, reduced motion preferences, ARIA-friendly
- **Mobile-first design** with breakpoints for tablets and phones

### `deck.js`
- **`createDeck()`** – Creates the 44-card Scoundrel deck
- **`shuffleDeck(deck, seed)`** – Fisher–Yates shuffle with optional seeding
- **`getCardType(card)`** – Returns card's type (MONSTER, WEAPON, POTION)
- **Utility functions** – `isMonster()`, `isWeapon()`, `isPotion()`, `cardToString()`

### `renderer.js`
- **`renderGame(gameState)`** – Renders HUD, room grid, and action log
- **`renderHUD(gameState)`** – Updates health bar, weapon, turn counter, deck count
- **`renderRoom(gameState)`** – Renders the 4-card room grid
- **`createCardElement(card, index, gameState)`** – Creates a clickable card button
- **`logAction(message, type)`** – Adds events to the action log
- **`showGameOverModal(gameState)`** – Displays win/loss screen with score
- **Modal helpers** – Show/close help and game-over dialogs

### `game.js`
- **`GameState` class** – Manages all game state (health, deck, room, weapons, etc.)
  - `serialize()` / `deserialize()` – LocalStorage persistence
- **`ScoundrelGame` class** – Main game controller
  - **`newGame()`** – Starts a fresh dungeon
  - **`drawRoom()`** – Draws 4 cards into the room
  - **`selectCard(index)`** – Player chooses a card to resolve
  - **`resolveCard(card, index)`** – Routes to type-specific resolution
  - **`resolveMonster(card, index)`** – Handles monster damage and the non-increasing rule
  - **`resolveWeapon(card, index)`** – Equips a new weapon
  - **`resolvePotion(card, index)`** – Heals the player
  - **`avoidRoom()`** – Avoids the room (with restrictions)
  - **`completeRoom()`** – Handles the 4th card carryover
  - **`endGameWin()` / `endGameLoss()`** – End states and scoring
  - **`saveGame()`** – Persists to LocalStorage
  - **Event listeners** – Keyboard shortcuts and button handling

---

## ♿ Accessibility Features

- **Full keyboard navigation** – Tab through cards, press Enter to select
- **ARIA labels** – Descriptive labels on all interactive elements
- **Live region** – Action log updates announced to screen readers
- **Focus styles** – Clear visual feedback on focused elements
- **Reduced motion** – Respects `prefers-reduced-motion` CSS media query
- **Color contrast** – WCAG AA compliant throughout
- **Screen reader support** – Semantic HTML and proper ARIA attributes

---

## 🎨 Visual Design

- **Modern color palette** with CSS custom properties
- **Card styling** with distinct colors per type:
  - 🖤 **Monsters:** dark blue gradient
  - ⬜ **Weapons:** gold/orange gradient
  - 💜 **Potions:** red gradient
- **Animations:**
  - Smooth card flip on reveal
  - Health bar transitions
  - Slide-in action log entries
  - Modal transitions
- **Responsive:** Mobile-first grid layout adapts to all screen sizes

---

## 💾 Game Persistence

- **LocalStorage** automatically saves your game after every action
- **Restart** button reloads your last saved game
- Game state includes:
  - Current health, deck, room, weapons
  - Turn counter, avoid status, potion usage
  - All game history for recovery

---

## 🧪 Implementation Details

### Non-Increasing Weapon Rule

The most complex rule is enforced in `resolveMonster()`:

```javascript
const canUseWeapon = 
    this.gameState.weaponLastDefeated === null ||
    card.value <= this.gameState.weaponLastDefeated;
```

When a weapon defeats a monster, `weaponLastDefeated` is updated. If a subsequent monster's value exceeds this, the weapon cannot be used—you must go bare-handed.

### Potion Restriction

Only one potion per room can be used:

```javascript
if (this.gameState.potionUsedThisTurn) {
    logAction(`Only 1 potion per room. ${cardToString(card)} discarded.`, 'info');
    return;
}
```

### Avoid Restriction

You cannot avoid twice in a row:

```javascript
if (this.gameState.avoidedLastTurn) {
    logAction('Cannot avoid twice in a row!', 'damage');
    return;
}
```

After avoiding, `avoidedLastTurn` is set to `true` and reset to `false` when you face a room.

### Card Carryover

When you face a room, you resolve 3 of 4 cards. The 4th card is:

```javascript
if (carriedIndex !== null) {
    const carried = this.gameState.room[carriedIndex];
    this.gameState.room = [carried];
}
```

The carried card becomes the first card in the next room.

---

## 🎯 Key Gameplay Strategies

1. **Weapon Management:**
   - Higher-value weapons allow you to defeat stronger monsters without taking damage
   - Equipping a new weapon resets your sequence (can't defeat higher values until you defeat one)

2. **Potion Economy:**
   - Use potions wisely—only 1 per room
   - Heal before facing high-value monsters

3. **Avoid Timing:**
   - Use avoid when the room is dangerous and you can't afford the damage
   - Remember: you can only avoid every other room

4. **Deck Knowledge:**
   - The dungeon is deterministic once shuffled
   - Early weapon cards might set your damage ceiling for the entire game

---

## 📱 Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

Requires ES6+ support (`const`, arrow functions, classes, template literals).

---

## 🔧 Technical Stack

- **HTML5:** Semantic structure, `<dialog>` modals
- **CSS3:** Grid, flexbox, custom properties, animations, media queries
- **JavaScript (ES6+):** Classes, arrow functions, Set data structure, LocalStorage

**No external dependencies.** Runs entirely in the browser without a build step.

---

## 📚 Rules Reference Card

| Action | Effect |
|--------|--------|
| **Face Monster (no weapon)** | Take damage = monster value |
| **Face Monster (with weapon)** | Damage = monster − weapon (min 0). If defeated, stack. |
| **Use Weapon (violating sequence)** | Cannot use; take full monster damage bare-handed. |
| **Equip Weapon** | Old weapon + stack discarded. Reset sequence. |
| **Use Potion** | Heal by value (capped at 20). Only 1 per room. |
| **Avoid Room** | All 4 cards go to bottom of deck. Cannot avoid again next turn. |
| **Carry 4th Card** | Unresolved card becomes 1st card of next room. |

---

## 📝 License

This is a fan implementation of the **Scoundrel** card game. Scoundrel is designed by [David Digby](https://www.boardgamegeek.com/boardgame/221762/scoundrel) and is available from [Kaboomers Games](https://www.kaboomers.com/).

---

**Enjoy the dungeon! 🎲**
