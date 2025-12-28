# Quick Start Guide

## 🚀 Get Started in 30 Seconds

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Web Server
```bash
npm run web
```

### 3. Open Your Browser
Navigate to: **http://localhost:3000**

### 4. Get Recommendations
- Type a location (e.g., "Koramangala")
- Click "Get Recommendations"
- Enjoy your personalized food suggestions! 🍛

## That's It!

You now have a beautiful web interface showing contextual street food recommendations.

## What You'll See

### Homepage
- Clean, modern interface with purple gradient
- Search box with autocomplete
- "View All Locations" button

### After Search
- 3 recommendation cards showing:
  - Food name and description
  - Why it fits your context
  - Where to find it nearby
- Context info (your location and time of day)

## Alternative: Terminal Interface

Prefer the command line?
```bash
npm run dev
```

## Need Help?

- **Web UI Guide**: See `WEB_UI_GUIDE.md`
- **Full Documentation**: See `README.md`
- **API Reference**: Check `WEB_UI_COMPLETE.md`

## Troubleshooting

**Port 3000 already in use?**
Edit `src/web-server.ts` and change the port number.

**Server won't start?**
1. Run `npm install` again
2. Run `npm run build`
3. Try `npm run web` again

**No recommendations showing?**
Make sure `product.md.txt` exists in the root directory.

## What's Next?

Try different locations:
- Koramangala
- Indiranagar
- MG Road
- Whitefield
- HSR Layout
- ...and 20+ more!

Click "View All Locations" to see the complete list.

Enjoy! 🎉
