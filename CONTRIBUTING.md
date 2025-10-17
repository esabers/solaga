# Contributing to Solaga

Thank you for your interest in contributing to Solaga! This guide will help you get started.

## Ways to Contribute

1. **Build a Game** - Create a new game using our SDK
2. **Improve Core Platform** - Enhance the core protocol
3. **Improve SDK** - Add utilities and helpers
4. **Documentation** - Improve guides and examples
5. **Bug Reports** - Report issues and bugs
6. **Testing** - Write tests for games and core functionality

## Building Your First Game

### Quick Start

1. **Fork the game template**
   ```bash
   cp -r programs/game-template programs/my-awesome-game
   cd programs/my-awesome-game
   ```

2. **Customize the game logic**
   Edit `src/lib.rs` with your game mechanics:
   ```rust
   pub fn play_my_game(
       ctx: Context<PlayGame>,
       bet_amount: u64,
       game_params: Vec<u8>,
   ) -> Result<()> {
       // Your game logic here
       Ok(())
   }
   ```

3. **Use verifiable randomness**
   ```rust
   // Request random number
   let randomness_request = RandomnessRequest {
       player: ctx.accounts.player.key(),
       game: ctx.accounts.game_state.key(),
       min_value: 1,
       max_value: 100,
   };
   ```

4. **Test your game**
   ```bash
   anchor test
   ```

5. **Deploy to devnet**
   ```bash
   anchor deploy --provider.cluster devnet
   ```

## SDK Development

To add features to the SDK:

1. **Add to `sdk/src/`**
   - Create new utility files
   - Export from `index.ts`

2. **Build the SDK**
   ```bash
   cd sdk
   npm run build
   ```

3. **Test in example project**
   ```bash
   npm link
   cd ../app
   npm link @solaga/sdk
   ```

## Code Standards

### TypeScript/JavaScript
- Use TypeScript for type safety
- Follow ESLint configuration
- Use meaningful variable names
- Add JSDoc comments for public APIs

### Rust
- Follow Rust style guidelines
- Use descriptive function names
- Add documentation comments
- Run `cargo fmt` before committing

### React Components
- Use functional components with hooks
- Keep components focused and small
- Use TypeScript for props
- Follow accessibility best practices

## Testing

### Unit Tests
```bash
# SDK tests
cd sdk
npm test

# Frontend tests
cd app
npm test
```

### Integration Tests
```bash
# Solana program tests
anchor test
```

### Game Fairness Testing
Use SDK utilities to verify game fairness:

```typescript
import { RandomnessUtils } from '@solaga/sdk';

// Simulate 10,000 rounds
const winRate = RandomnessUtils.simulateOutcomes(0.5, 10000);
console.log(`Win rate: ${winRate}`); // Should be ~0.5
```

## Pull Request Process

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/my-new-feature
   ```

3. **Make your changes**
   - Write clean, documented code
   - Add tests
   - Update documentation

4. **Commit your changes**
   ```bash
   git commit -m "Add my new feature"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/my-new-feature
   ```

6. **Open a Pull Request**
   - Describe your changes
   - Link any related issues
   - Add screenshots for UI changes

## Game Submission Guidelines

To submit a game to the official marketplace:

### Requirements
- ✅ Uses Solaga SDK or implements core protocol
- ✅ Implements verifiable randomness correctly
- ✅ Has proper house edge (1-3% recommended)
- ✅ Includes comprehensive tests
- ✅ Has clear documentation
- ✅ Passes security review

### Submission Process
1. Build and test your game thoroughly
2. Deploy to devnet and share program ID
3. Submit game details via GitHub issue:
   - Game name and description
   - Program ID (devnet)
   - House edge percentage
   - Min/max bet limits
   - Link to source code
   - Test results and fairness proof

4. Community review period (7 days)
5. Security audit (if applicable)
6. Approval and listing

## Game Design Best Practices

### Fairness
- Use verifiable randomness for all outcomes
- Display house edge transparently
- Allow users to verify results on-chain

### UX
- Clear instructions and rules
- Show win probabilities
- Smooth animations and feedback
- Mobile-responsive design

### Performance
- Minimize transaction costs
- Batch operations when possible
- Cache data appropriately
- Handle errors gracefully

### Security
- Validate all inputs
- Prevent manipulation attempts
- Handle edge cases
- Implement proper access controls

## Example Game Ideas

Looking for inspiration? Here are some ideas:

- **Roulette** - Spin the wheel, bet on numbers/colors
- **Crash** - Multiplier increases, cash out before crash
- **Slots** - Match symbols for payouts
- **Plinko** - Drop ball, bounce to win
- **Blackjack** - Beat the dealer
- **Mines** - Reveal tiles, avoid bombs
- **Wheel of Fortune** - Spin for prizes
- **Keno** - Number lottery game
- **Baccarat** - Player vs Banker
- **Hi-Lo** - Guess if next card is higher or lower

## Getting Help

- 📚 Read the [SDK documentation](./sdk/README.md)
- 💬 Join our [Discord](https://discord.gg/solaga)
- 🐛 Check existing [GitHub Issues](https://github.com/yourusername/solaga/issues)
- 📧 Email: developers@solaga.io

## Community Guidelines

- Be respectful and inclusive
- Help others learn and grow
- Share knowledge and insights
- Report security issues responsibly
- Have fun building!

## Recognition

Contributors will be recognized in:
- README contributors section
- Discord contributor role
- Revenue share for popular games
- Early access to new features

Thank you for helping build the future of decentralized gaming! 🎰🚀
