# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a SolidStart application for a betting calculator that helps determine optimal bet sizing using various strategies including the Kelly Criterion. The app calculates recommended bets based on bankroll, odds, win probability, and confidence levels.

## Development Commands

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Architecture

### Tech Stack
- **Framework**: SolidStart (built on SolidJS)
- **Build Tool**: Vinxi
- **Package Manager**: pnpm
- **TypeScript**: Strict mode enabled

### Project Structure
- `/src/app.tsx` - Main application component
- `/src/lib/calculator.ts` - Core betting calculation logic implementing Kelly Criterion and various betting strategies
- `/src/entry-client.tsx` - Client-side entry point
- `/src/entry-server.tsx` - Server-side entry point
- `/app.config.ts` - SolidStart configuration

### Key Features in calculator.ts
- Kelly Criterion implementation for optimal bet sizing
- Multiple betting strategies (conservative, standard, aggressive)
- Edge calculation based on win probability vs implied probability
- Confidence-based bet adjustments
- Currency formatting for Kazakhstan Tenge (₸)

### Path Aliases
- `~/` maps to `./src/` directory (configured in tsconfig.json)

## Development Notes
- Uses ESNext target with module resolution set to bundler
- JSX is preserved with SolidJS as the import source
- No test framework currently configured