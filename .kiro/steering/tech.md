# Technology Stack

## Language & Runtime

- **TypeScript 5.7+** with strict mode enabled
- **Node.js** with ES2022 modules
- **ES Modules** (type: "module" in package.json)

## Build System

- **TypeScript Compiler (tsc)**: Compiles to `dist/` directory
- **tsx**: Development runtime for TypeScript execution
- Source maps and declaration files enabled

## Testing

- **Vitest**: Test runner with globals enabled
- **fast-check**: Property-based testing library
- Test organization:
  - `tests/unit/`: Unit tests for specific scenarios
  - `tests/property/`: Property-based tests for universal correctness

## Dependencies

### Core
- **dotenv**: Environment variable management
- **express**: Web server framework (port 3003)
- **node-fetch**: HTTP client for external APIs

### AI & External Services
- **Groq API**: LLM service (llama-3.1-70b-versatile, free tier)
- **OpenStreetMap Overpass API**: Restaurant data (free, no API key required)

### Frontend
- **Vanilla JavaScript**: No framework, optimized for performance
- **Google Fonts**: Poppins font family
- **CSS3**: Modern styling with gradients, animations, flexbox

## Common Commands

```bash
# Development
npm run dev          # Run CLI with tsx (hot reload)
npm run web          # Run web server with tsx on port 3003

# Building
npm run build        # Compile TypeScript to dist/

# Production
npm start            # Run compiled CLI from dist/

# Testing
npm test             # Run all tests once
npm run test:watch   # Run tests in watch mode
```

## TypeScript Configuration

- Target: ES2022
- Module: ES2022
- Strict mode enabled
- Output: `dist/` directory
- Source: `src/` directory
- Declaration files and source maps generated

## Environment Variables

```bash
# Required
GROQ_API_KEY=<your-groq-api-key>

# Optional
PORT=3003                    # Web server port (default: 3003)
NODE_ENV=development         # Environment (development/production)
```

## API Integrations

### Groq LLM API
- **Model**: llama-3.1-70b-versatile
- **Tier**: Free
- **Purpose**: AI reasoning for recommendations
- **Fallback**: Rule-based reasoning if API unavailable
- **Rate Limits**: Generous free tier limits

### OpenStreetMap Overpass API
- **Endpoint**: https://overpass-api.de/api/interpreter
- **Authentication**: None required (completely free)
- **Purpose**: Fetch nearby restaurants
- **Timeout**: 60 seconds
- **Retries**: 3 automatic retries with 2-second delays
- **Rate Limits**: Fair use policy (no hard limits)

## Frontend Architecture

### No Build Step
- Pure HTML, CSS, JavaScript
- No webpack, vite, or bundler needed
- Fast development iteration
- Easy deployment

### CSS Features
- CSS Variables for theming
- Flexbox and Grid layouts
- CSS animations and transitions
- Responsive design with media queries
- Optimized for 100% browser zoom
- Sticky positioning for search section
- Fixed positioning for modals (at body level)

### JavaScript Features
- ES6+ syntax
- Async/await for API calls
- Event delegation
- DOM manipulation
- Keyboard event handling (ESC key)
- Body scroll lock for modals
- Time formatting without seconds
- Conditional rendering (no distance labels)

## Performance Optimizations

### Frontend
- Minimal JavaScript (no framework overhead)
- CSS animations (GPU accelerated)
- Lazy loading of recommendations
- Debounced search input
- Cached location data

### Backend
- In-memory geocoding (< 10ms)
- Async agent execution
- Connection pooling for external APIs
- Error boundaries with graceful degradation

### API Calls
- OpenStreetMap: 1-5s (with retries)
- Groq LLM: 2-4s
- Total response time: 3-9s

## Browser Compatibility

- Chrome/Edge (Chromium): ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

## Development Tools

- **tsx**: Fast TypeScript execution
- **Vitest**: Modern test runner
- **fast-check**: Property-based testing
- **TypeScript**: Type checking and IntelliSense
- **ESLint**: Code linting (optional)
- **Prettier**: Code formatting (optional)

## Deployment

### Development
```bash
npm run web
# Server starts on http://localhost:3003
```

### Production
```bash
npm run build
npm start
# Or use process manager like PM2
pm2 start dist/web-server.js --name bangalore-food
```

### Environment Setup
1. Copy `.env.example` to `.env`
2. Add your Groq API key
3. Configure port if needed
4. Run `npm install`
5. Run `npm run web`

## Security Considerations

### Current Implementation
- CORS enabled for all origins (development)
- No authentication (public demo)
- No rate limiting
- API keys in environment variables
- Input validation on backend

### Production Recommendations
- Restrict CORS to specific domains
- Add rate limiting (express-rate-limit)
- Implement authentication if needed
- Use HTTPS/TLS
- Add request validation middleware
- Monitor API usage
- Rotate API keys regularly

## Monitoring & Logging

### Current
- Console logging for development
- Error messages to user
- No metrics collection

### Recommended
- Winston/Pino for structured logging
- Prometheus for metrics
- Grafana for dashboards
- Health check endpoint
- Error tracking (Sentry)

## Recent Technical Improvements

### UI Optimizations
- Scaled all elements by 10-15% for 100% zoom compatibility
- Moved modal to body level for proper fixed positioning
- Added sticky positioning to search section
- Implemented body scroll lock for modals
- Added keyboard accessibility (ESC key)
- Removed seconds from time display
- Removed distance labels for cleaner UI

### API Improvements
- OpenStreetMap retry logic (3 attempts)
- 60-second timeout for external calls
- Graceful degradation for API failures
- Hardcoded food mappings for consistency

### Code Quality
- TypeScript strict mode
- Comprehensive type definitions
- Property-based testing
- Error boundaries
- Dependency injection
