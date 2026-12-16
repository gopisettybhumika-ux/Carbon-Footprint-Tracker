# EcoTrack – Carbon Footprint Tracker

A modern, responsive web application that helps users calculate, monitor, and reduce their personal carbon footprint across **transportation**, **electricity consumption**, and **food habits**.

## Key Features

- **Home & Climate Awareness**: Project overview, environmental impact context, climate statistics, and direct navigation to the calculator and dashboard.
- **Interactive Carbon Calculator**:
  - **Travel Details**: Vehicle selection (`Car`, `Motorbike`, `Bus`, `Train`, `Bicycle`) + daily distance in `km/day`.
  - **Electricity Usage**: Monthly usage in `kWh/month` with quick presets.
  - **Food Habits**: `Vegan`, `Vegetarian`, `Mixed Diet`, and `Non-Vegetarian`.
  - **Configurable Emission Factors**: Customize vehicle, grid (`kg CO₂e/kWh`), and dietary emission factors, or reset to defaults.
  - **Validation & Transparency**: Full inline validation, Reset button, and clearly stated calculation formulas and planning-level assumptions.
- **Interactive Analytics Dashboard**:
  - **Daily, Weekly, and Monthly** report views.
  - **Chart.js Visualizations**: Doughnut/Pie chart, Bar chart, Month-over-Month comparison chart, and multi-entry progress line chart.
  - **Green Score (0–100)**, **Environmental Impact Level**, and **Goal Progress Tracker**.
  - **PDF Report Download**: Export a formatted PDF report via `jsPDF`.
- **Eco-Friendly Suggestions**: Personalized recommendations highlighting the user's highest-emitting category plus an interactive monthly CO₂e savings simulator.
- **User Profile & History**: Save user name, monthly CO₂e target, and calculation history in browser `localStorage`, seeded with sample data for first-time visitors.
- **EcoBot Assistant**: Interactive AI-style sustainability chatbot aware of the user's live footprint and Green Score.

## Folder Structure

```text
ecotrack/
├── backend/                  # Optional Python Flask + MongoDB REST API
│   ├── app.py
│   └── requirements.txt
├── src/
│   ├── components/
│   │   ├── CarbonCalculator.jsx
│   │   ├── Dashboard.jsx
│   │   ├── EcoChatbot.jsx
│   │   ├── EcoSuggestions.jsx
│   │   ├── Footer.jsx
│   │   ├── HomePage.jsx
│   │   ├── Navbar.jsx
│   │   └── UserProfile.jsx
│   ├── data/
│   │   ├── ecoTips.js
│   │   ├── emissionFactors.js
│   │   └── sampleData.js
│   ├── utils/
│   │   ├── carbonCalculations.js
│   │   ├── carbonCalculations.test.js
│   │   ├── chatbotEngine.js
│   │   ├── pdfReport.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Setup & Installation

### 1. Frontend (Standalone — Works Out of the Box with `localStorage`)

```bash
cd ecotrack
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### 2. Run Unit Tests & Production Build

```bash
npm test
npm run build
```

### 3. Optional Backend (Python Flask + MongoDB)

The frontend stores all user profile data, emission factors, and calculation history directly in browser `localStorage` with zero backend setup required. If you also want to run the optional Flask + MongoDB REST API:

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Set `MONGO_URI` (defaults to `mongodb://localhost:27017/`) if connecting to a remote MongoDB instance.
