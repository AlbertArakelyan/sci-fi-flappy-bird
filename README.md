# Cyber Bird - Sci-Fi Flappy Bird

A sci-fi themed version of the classic Flappy Bird game built with HTML5 Canvas and Web Audio API.

## Features

### Visual Elements
- **Sci-fi theme**: Neon cyan and magenta color scheme with glowing effects
- **Animated background**: Moving star field and grid pattern
- **Particle effects**: Glowing particles for jumps, scoring, and explosions
- **Bird trail**: Glowing energy trail following the cyber bird
- **Neon barriers**: Glowing energy barriers instead of pipes
- **Custom UI**: Futuristic interface with Orbitron font

### Audio System
- **Procedural sound effects**: All sounds generated using Web Audio API
- **Jump sound**: Energy pulse effect when boosting
- **Score sound**: Success chime when passing barriers
- **Game over sound**: System failure alert
- **Ambient background**: Subtle sci-fi hum during gameplay

### Gameplay
- **Controls**: Space bar or mouse click to boost the cyber bird
- **Physics**: Smooth gravity and momentum system
- **Scoring**: Points earned for each barrier passed
- **High score**: Persistent high score storage using localStorage
- **Responsive design**: Clean UI that adapts to the game state

## How to Play

1. Open `index.html` in a modern web browser
2. Click "START MISSION" to begin
3. Use Space bar or mouse clicks to boost the cyber bird upward
4. Navigate through the energy barriers without touching them
5. Try to achieve the highest score possible!

## Files Structure

- `index.html` - Main HTML structure
- `style.css` - Sci-fi themed CSS styling with animations
- `game.js` - Main game logic and rendering
- `audio.js` - Procedural audio system using Web Audio API

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- Web Audio API
- CSS3 animations
- ES6 JavaScript features

## Technical Features

- Object-oriented JavaScript architecture
- Smooth 60fps animation using requestAnimationFrame
- Particle system for visual effects
- Collision detection system
- State management (menu, playing, game over)
- Responsive canvas rendering
- Procedural audio generation