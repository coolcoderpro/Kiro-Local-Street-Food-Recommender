# API Setup Guide

This guide will help you set up the external APIs for real restaurant data and LLM reasoning.

## Quick Start (No Setup Required)

The app works out of the box with:
- ✅ Fallback LLM reasoning (no API key needed)
- ✅ Local restaurant database (50+ restaurants)

## Enhanced Mode (Recommended)

For better results, set up these free APIs:

### 1. Groq LLM (Free & Fast) ⚡

**Why**: Fast, free LLM API with generous limits

**Steps**:
1. Go to https://console.groq.com/
2. Sign up for free account
3. Create an API key
4. Copy the API key

**Add to `.env`**:
```bash
GROQ_API_KEY=gsk_your_api_key_here
LLM_PROVIDER=groq
GROQ_MODEL=llama-3.1-70b-versatile
```

**Benefits**:
- ⚡ Very fast responses (~500 tokens/sec)
- 🆓 Free tier: 14,400 requests/day
- 🧠 High-quality reasoning
- 🎯 Better food recommendations

### 2. Google Places API (Optional)

**Why**: Real-time restaurant data from Google Maps

**Steps**:
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable "Places API"
4. Create credentials → API Key
5. Restrict key to "Places API" only

**Add to `.env`**:
```bash
GOOGLE_PLACES_API_KEY=AIza_your_api_key_here
```

**Benefits**:
- 🗺️ Real restaurant locations
- ⭐ Live ratings and reviews
- 📍 Accurate addresses
- 🆓 Free tier: $200 credit/month

**Note**: Google Places API is optional. The app works great with just Groq LLM + local database.

## Setup Instructions

### Step 1: Create `.env` file

```bash
cp .env.example .env
```

### Step 2: Add your API keys

Edit `.env` file:

```bash
# Groq LLM (Recommended)
GROQ_API_KEY=gsk_your_actual_key_here
LLM_PROVIDER=groq
GROQ_MODEL=llama-3.1-70b-versatile

# Google Places (Optional)
GOOGLE_PLACES_API_KEY=AIza_your_actual_key_here
```

### Step 3: Restart the server

```bash
npm run web
```

You should see:
```
✅ Groq LLM configured
🌐 Server running at: http://localhost:3003
🤖 AI Architecture Status:
   LLM: ✅ Connected
   Model: llama-3.1-70b-versatile
```

## Configuration Options

### LLM Providers

#### Option 1: Groq (Recommended)
```bash
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.1-70b-versatile
```

**Models available**:
- `llama-3.1-70b-versatile` (recommended) - Best quality
- `llama-3.1-8b-instant` - Fastest
- `mixtral-8x7b-32768` - Good balance

#### Option 2: Ollama (Local)
```bash
LLM_PROVIDER=ollama
```

Then run:
```bash
ollama serve
ollama pull llama2
```

#### Option 3: Fallback (No Setup)
```bash
LLM_PROVIDER=fallback
```

Uses intelligent template-based reasoning.

## Testing Your Setup

### Test Groq LLM

```bash
curl https://api.groq.com/openai/v1/models \
  -H "Authorization: Bearer $GROQ_API_KEY"
```

Should return list of available models.

### Test Google Places

```bash
curl "https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=12.9716,77.5946&radius=1000&type=restaurant&key=$GOOGLE_PLACES_API_KEY"
```

Should return restaurants near MG Road, Bangalore.

### Test in App

1. Start server: `npm run web`
2. Open: http://localhost:3003
3. Search: "Koramangala"
4. Check console logs for:
   - `✅ Groq LLM configured`
   - `🌐 Fetching from Google Places API...`
   - `✓ Found X places from Google`

## Troubleshooting

### "Groq API key not configured"

**Solution**: Check `.env` file has correct key:
```bash
GROQ_API_KEY=gsk_...  # Must start with 'gsk_'
```

### "Google Places API error"

**Solutions**:
1. Check API key is correct
2. Verify "Places API" is enabled in Google Cloud Console
3. Check billing is enabled (free tier requires credit card)
4. Verify API key restrictions allow "Places API"

### "LLM: ⚠️ Fallback mode"

This is normal if no API keys are configured. The app still works!

To enable LLM:
1. Add `GROQ_API_KEY` to `.env`
2. Set `LLM_PROVIDER=groq`
3. Restart server

## Cost Estimates

### Groq (Free Tier)
- **Free**: 14,400 requests/day
- **Cost**: $0.00
- **Enough for**: ~600 users/day

### Google Places (Free Tier)
- **Free**: $200 credit/month
- **Cost per request**: $0.017
- **Free requests**: ~11,700/month
- **Enough for**: ~390 users/day

### Total Cost
- **With free tiers**: $0.00/month
- **After free tier**: ~$0.02 per user

## Recommended Setup

For best results:

```bash
# .env
GROQ_API_KEY=gsk_your_key_here
LLM_PROVIDER=groq
GROQ_MODEL=llama-3.1-70b-versatile

# Google Places is optional
# GOOGLE_PLACES_API_KEY=AIza_your_key_here
```

This gives you:
- ✅ Fast, high-quality LLM reasoning
- ✅ Local restaurant database (50+ places)
- ✅ Zero cost (within free tiers)
- ✅ Great user experience

## Security Notes

1. **Never commit `.env` file** - It's in `.gitignore`
2. **Restrict API keys** - Use key restrictions in Google Cloud Console
3. **Rotate keys regularly** - Generate new keys every few months
4. **Monitor usage** - Check Groq/Google dashboards for unusual activity

## Support

- **Groq**: https://console.groq.com/docs
- **Google Places**: https://developers.google.com/maps/documentation/places
- **Issues**: Check console logs for detailed error messages
