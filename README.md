# Eterna Pulse - Token Discovery & Leaderboard

A world-class implementation of a high-frequency trading dashboard, inspired by the Axiom Trade UI.

## 🚀 Performance Features
- **React.memo & useMemo**: Strategic memoization to handle real-time price ticks without DOM thrashing.
- **Fast Search**: Optimized filter logic for instantaneous asset discovery.
- **Dynamic CSS Transitions**: Price "flash" indicators (green/red) implemented via hardware-accelerated CSS classes.

## 🎨 Design System
- **Palette**: Background `#050505`, Primary `#00ffbd` (Mint), Border `#1f1f1f`.
- **Typography**: Inter (UI) & JetBrains Mono (Data/Prices) for maximum readability.
- **Mobile First**: Adaptive table layouts with horizontal swiping for leaderboard data.

## 🏗 Project Structure
- `/src/components`: UI components (Modals, Rows, Columns).
- `/src/services`: Mock data generator and price simulator.
- `/src/types`: Strict TypeScript definitions for Token and UI states.
- `App.tsx`: Main layout engine and state orchestrator.

## 🛠 Features Included
- **Real-time Leaderboard**: Ranked traders with Win Rate progress bars and PnL tracking.
- **Token Pulse**: Three-column discover view for New, Final Stretch, and Migrated pairs.
- **Interactive Modals**: Detailed token analytics and simulated trading actions.
- **Wallet Integration**: Mock connect/disconnect flow with UI feedback.