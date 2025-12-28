# Web UI Guide

## Overview

The Bangalore Street Food Recommender now has a beautiful web interface! Access it through your browser for a modern, interactive experience.

## Quick Start

### Start the Web Server

```bash
npm run web
```

The server will start at: **http://localhost:3000**

### Open in Browser

Simply open your browser and navigate to:
```
http://localhost:3000
```

## Features

### 🎨 Modern UI
- Beautiful gradient design with smooth animations
- Responsive layout that works on desktop and mobile
- Card-based recommendation display
- Real-time loading indicators

### 📍 Location Input
- **Autocomplete**: Start typing and see location suggestions
- **Location Browser**: Click "View All Locations" to see all 25+ neighborhoods
- **Quick Selection**: Click any location chip to instantly get recommendations

### 🍽️ Recommendations Display
- **Context Info**: See your location and current time of day
- **Detailed Cards**: Each recommendation shows:
  - Food name and description
  - Reasoning for why it fits
  - Nearby locations with distances
  - Beautiful visual hierarchy

### 💡 User Experience
- Instant feedback with loading states
- Clear error messages
- Smooth transitions and hover effects
- Mobile-friendly responsive design

## API Endpoints

The web server exposes these REST APIs:

### GET /api/locations
Returns all available locations.

**Response:**
```json
{
  "locations": ["Koramangala", "Indiranagar", "MG Road", ...]
}
```

### POST /api/geocode
Converts location name to coordinates.

**Request:**
```json
{
  "locationName": "Koramangala"
}
```

**Response:**
```json
{
  "location": {
    "latitude": 12.9352,
    "longitude": 77.6245,
    "address": "Koramangala"
  }
}
```

### POST /api/recommendations
Gets food recommendations for a location.

**Request:**
```json
{
  "location": {
    "latitude": 12.9352,
    "longitude": 77.6245,
    "address": "Koramangala"
  }
}
```

**Response:**
```json
{
  "recommendations": [...],
  "context": {
    "temporal": {...},
    "spatial": {...},
    "cultural": {...}
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Architecture

### Frontend (public/)
- **index.html**: Main HTML structure
- **styles.css**: Modern CSS with gradients and animations
- **app.js**: Vanilla JavaScript for API calls and UI updates

### Backend (src/web-server.ts)
- **Express.js**: Web server framework
- **REST API**: Three endpoints for locations, geocoding, and recommendations
- **Static Files**: Serves frontend from public/ directory

### Integration
- Frontend calls backend APIs
- Backend uses existing recommendation engine
- No external dependencies - fully local

## Development

### File Structure
```
public/
├── index.html      # Main page
├── styles.css      # Styling
└── app.js          # Frontend logic

src/
└── web-server.ts   # Express server
```

### Making Changes

1. **Frontend Changes**: Edit files in `public/` - refresh browser to see changes
2. **Backend Changes**: Edit `src/web-server.ts` - restart server with `npm run web`
3. **Core Logic**: Edit recommendation engine files - rebuild with `npm run build`

## Comparison: CLI vs Web

### CLI (Terminal)
```bash
npm run dev
```
- Text-based interface
- Keyboard input
- Good for quick testing
- Developer-friendly

### Web (Browser)
```bash
npm run web
```
- Visual interface
- Mouse/touch input
- Better for demos
- User-friendly

## Tips

1. **Quick Testing**: Use the "View All Locations" button to explore different neighborhoods
2. **Autocomplete**: Start typing location names for suggestions
3. **Mobile**: The UI is fully responsive - try it on your phone!
4. **API Testing**: Use the REST endpoints for integration with other apps

## Troubleshooting

### Port Already in Use
If port 3000 is busy, edit `src/web-server.ts` and change:
```typescript
const port = 3000; // Change to 3001, 3002, etc.
```

### Server Not Starting
1. Make sure dependencies are installed: `npm install`
2. Build the project: `npm run build`
3. Check for errors in the console

### No Recommendations
1. Make sure `product.md.txt` exists in the root directory
2. Check browser console for errors
3. Verify the backend is running (check terminal output)

## Next Steps

- Add more neighborhoods to the geocoding service
- Customize the UI colors and styling
- Add user preferences (dietary restrictions, spice level)
- Implement favorites/history
- Add map integration for visual location selection

Enjoy your beautiful web interface! 🎉
