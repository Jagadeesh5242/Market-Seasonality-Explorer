
# Market Seasonality Explorer

## Overview

An advanced React + TypeScript + Vite application for visualizing historical volatility, liquidity, and performance data across daily, weekly, and monthly timeframes for financial instruments. Built for GoQuant recruitment assignment.

## Features

- Interactive calendar with daily, weekly, and monthly views
- Smooth transitions and navigation between months/years
- Volatility heatmap (color-coded cells)
- Liquidity indicators (volume, patterns)
- Performance metrics (arrows, color)
- Multi-timeframe support (daily, weekly, monthly)
- Hover tooltips, click for details, filter controls
- Date range selection for custom analysis
- Zoom-in/zoom-out for calendar and charts
- Data dashboard panel with detailed metrics
- Technical indicators (SMA, RSI)
- Responsive design for all device sizes
- Export functionality (PDF, CSV, image)
- Custom color schemes (theme switcher)
- Data comparison (side-by-side)
- Alert system for volatility/performance thresholds
- Historical pattern/anomaly highlighting
- Real API integration (Alpha Vantage, Binance)
- Animation effects for transitions
- Comprehensive error handling
- Unit tests for critical components

## Setup & Usage

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
## Market Seasonality Explorer

A modern, robust, and accessible React application for exploring financial market seasonality, real-time orderbook data, and advanced analytics. Built with TypeScript, Vite, Material-UI (MUI), Zustand, and Recharts.

---

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Usage](#usage)
- [Testing](#testing)
- [Accessibility & Robustness](#accessibility--robustness)
- [Submission Guidelines](#submission-guidelines)
- [Evaluation Criteria](#evaluation-criteria)
- [Edge Cases & Error Handling](#edge-cases--error-handling)
- [License](#license)

---

## Features
- 📅 **Seasonality Calendar**: Visualize daily, weekly, and monthly market performance for selected instruments.
- 📊 **Dashboard Charts**: Interactive charts for volatility, liquidity, performance, and technical indicators (SMA, RSI).
- 📈 **Real-Time Orderbook**: Live Binance orderbook panel for crypto assets.
- 🧩 **Comparison Mode**: Side-by-side instrument comparison.
- 🖨️ **Export**: Download calendar as PDF/PNG, export chart data as CSV.
- 🎨 **Themes**: Default, High Contrast, and Colorblind-friendly themes.
- 🦾 **Accessibility**: ARIA roles/labels, keyboard navigation, and screen reader support.
- 🛡️ **Robustness**: Error boundaries, type safety, and comprehensive error handling.

## Tech Stack
- **React** (TypeScript, Vite)
- **Material-UI (MUI)** for UI and theming
- **Recharts** for data visualization
- **Zustand** for state management
- **Jest** & **React Testing Library** for testing
- **Alpha Vantage API** (historical data)
- **Binance API** (real-time orderbook)

## Project Structure
```
market-seasonality-explorer/
├── public/
├── src/
│   ├── api/                # API clients (binanceOrderbookApi, seasonalityApi)
│   ├── assets/             # Static assets
│   ├── components/         # UI components (Calendar, Charts, Orderbook, etc.)
│   ├── hooks/              # Custom React hooks
│   ├── store/              # Zustand state store
│   ├── theme/              # MUI theme config
│   ├── types/              # TypeScript types
│   ├── utils/              # Utility functions
│   ├── tests/              # Unit tests
│   ├── App.tsx             # Main app logic
│   └── ...
├── package.json
├── vite.config.ts
├── README.md
└── ...
```

## Setup & Installation
1. **Clone the repo:**
   ```sh
   git clone <your-repo-url>
   cd market-seasonality-explorer
   ```
2. **Install dependencies:**
   ```sh
   npm install
   ```
3. **Set up API keys:**
   - Create a `.env` file in the root with your Alpha Vantage API key:
     ```env
     VITE_ALPHA_VANTAGE_API_KEY=your_key_here
     ```
   - Binance orderbook uses public endpoints (no key required).
4. **Start the dev server:**
   ```sh
   npm run dev
   ```

## Usage
- Select instruments, time frame, and layer to explore seasonality.
- Use the calendar to view daily/weekly/monthly stats.
- View real-time orderbook for BTCUSDT.
- Export calendar as PDF/PNG, export chart data as CSV.
- Switch between themes for accessibility.

## Testing
- Run all tests:
  ```sh
  npm test
  ```
- Tests are located in `src/tests/` and cover hooks, components, and integration scenarios.

## Accessibility & Robustness
- All interactive elements have ARIA roles/labels.
- Keyboard navigation is supported throughout the app.
- Error boundaries catch and display UI errors gracefully.
- TypeScript enforces type safety across the codebase.
- Responsive design for desktop and mobile.

## Submission Guidelines
- Ensure all features are working and tests pass.
- Include your `.env` file with a valid (free) Alpha Vantage API key.
- Push your code to a public GitHub repo and submit the link.
- Include screenshots or a short demo video (optional but recommended).

## Evaluation Criteria
- Code quality, structure, and maintainability
- Feature completeness and UI/UX polish
- Accessibility and responsiveness
- Robustness (error handling, type safety)
- Documentation and test coverage

## Edge Cases & Error Handling
- Handles API/network errors with user-friendly messages.
- Fallback UI for missing or incomplete data.
- Real-time orderbook auto-reconnects on failure.
- ErrorBoundary prevents app crashes from unhandled errors.
<img width="1924" height="1084" alt="Screenshot 2025-07-26 215854" src="https://github.com/user-attachments/assets/2c1dd249-4790-41c7-9d38-bfcbc72c106b" />
<img width="1924" height="1084" alt="Screenshot 2025-07-25 235054" src="https://github.com/user-attachments/assets/e78eacbc-aaa7-49e7-aa1c-c8d30dcd33a2" />
<img width="1924" height="1084" alt="Screenshot 2025-07-24 145921" src="https://github.com/user-attachments/assets/e02cf0ed-663e-4010-8e02-75175d5780b4" />
