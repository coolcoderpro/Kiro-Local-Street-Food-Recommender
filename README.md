# 🍛 Bangalore Street Food Recommender

An **AI-native, agent-based** recommendation system that suggests authentic Bangalore street food based on your location and time, powered by LLM reasoning.

![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-blue)
![Node.js](https://img.shields.io/badge/Node.js-ES2022-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- 🤖 **AI-Powered Recommendations** - Uses Groq LLM (llama-3.1-70b-versatile) for intelligent reasoning
- 🗺️ **30+ Bangalore Locations** - Organized into 6 area categories
- 🍽️ **50+ Street Foods** - Authentic local favorites with descriptions
- 🏪 **Real Restaurant Data** - Integrated with OpenStreetMap for nearby locations
- 🎨 **Beautiful UI** - Modern gradient design optimized for 100% zoom
- 📱 **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- ⌨️ **Keyboard Accessible** - ESC to close modals, full keyboard navigation
- 🆓 **Completely Free** - Uses free APIs (Groq, OpenStreetMap)

## 🏗️ Architecture

### AI-Native Agent System
```
User Input → Geocoding → AI Orchestrator → Agents → LLM → Recommendations
```

**5 Specialized Agents:**
1. **Context Agent** - Cultural grounding and local knowledge
2. **Time Intelligence Agent** - Semantic time understanding
3. **Location Intelligence Agent** - Area behavior analysis
4. **Food Discovery Agent** - Multi-source food aggregation
5. **Reasoning Agent** - LLM-driven recommendation generation

### Tech Stack
- **Backend**: TypeScript, Node.js, Express.js
- **Frontend**: Vanilla JavaScript (no framework)
- **LLM**: Groq API (llama-3.1-70b-versatile)
- **Maps**: OpenStreetMap Overpass API
- **Testing**: Vitest + fast-check (property-based testing)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Groq API key (free tier: https://console.groq.com)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/bangalore-street-food-recommender.git
cd bangalore-street-food-recommender

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

### Running the Application

```bash
# Start web server (recommended)
npm run web
# Open http://localhost:3003

# Or run CLI version
npm run dev
```

### Building for Production

```bash
# Compile TypeScript
npm run build

# Run production build
npm start
```

## 📖 Usage

### Web Interface
1. Open http://localhost:3003
2. Click "Browse All Locations" or type a location name
3. Select your neighborhood (e.g., "Koramangala", "Indiranagar")
4. Get 5 AI-powered food recommendations with:
   - Food description
   - AI reasoning for the suggestion
   - Nearby restaurants with Google Maps links

### CLI Interface
```bash
npm run dev
# Follow the interactive prompts
```

## 🗂️ Project Structure

```
src/
├── agents/              # AI agent implementations
├── services/            # External API integrations (Groq, OpenStreetMap)
├── web-server.ts        # Express.js server (port 3003)
├── ai-orchestrator.ts   # Agent coordination
├── area-food-config.ts  # Location-to-food mappings
└── types.ts             # TypeScript definitions

public/
├── index.html           # Web UI
├── styles.css           # Styling (optimized for 100% zoom)
└── app.js               # Frontend logic

tests/
├── unit/                # Unit tests
└── property/            # Property-based tests
```

## 🎯 Key Features Explained

### Deterministic Food Selection
Foods are mapped to areas using a hardcoded configuration for consistency:
- **Central/Commercial**: Pani Puri, Chaat, Pav Bhaji, Momos, Burgers
- **Traditional South**: Masala Dosa, Idli, Vada, Filter Coffee
- **Residential/Student**: Momos, Shawarma, Rolls, Maggi
- **Old Market/Heritage**: Kebabs, Samosa, Cutlets, Tea
- **North & West**: Chaat, Masala Puri, Dosa Varieties
- **IT/Tech Corridor**: Food Truck Burgers, Wraps, Fries

### AI Reasoning
The LLM considers:
- Current time of day
- Location characteristics
- Cultural context
- Available restaurants nearby
- Food preferences by area

### UI Optimizations
- Scaled for 100% browser zoom (no need to zoom out)
- Sticky search section (stays visible while scrolling)
- Modal at body level (proper viewport positioning)
- Body scroll lock when modal open
- Clean time display (no seconds)
- No distance labels (cleaner UI)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test tests/unit/temporal-context.test.ts
```

## 🔧 Configuration

### Environment Variables
```bash
GROQ_API_KEY=your_groq_api_key_here
PORT=3003
NODE_ENV=development
```

### API Keys
- **Groq API**: Get free key at https://console.groq.com
- **OpenStreetMap**: No API key required (completely free)

## 📊 API Endpoints

```
GET  /api/locations          # List all available locations
POST /api/geocode            # Convert location name to coordinates
POST /api/recommendations    # Get food recommendations
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Groq** for providing free LLM API access
- **OpenStreetMap** for free restaurant data
- **Bangalore** for the amazing street food culture! 🍛

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with ❤️ for Namma Bengaluru** 🏙️
