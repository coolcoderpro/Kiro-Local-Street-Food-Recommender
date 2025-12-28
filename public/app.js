// DOM Elements
const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const listLocationsBtn = document.getElementById('listLocationsBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const context = document.getElementById('context');
const recommendations = document.getElementById('recommendations');
const locationsList = document.getElementById('locationsList');
const closeModal = document.getElementById('closeModal');
const locationsGrid = document.getElementById('locationsGrid');
const locationSuggestions = document.getElementById('locationSuggestions');

// State
let allLocations = [];

// Initialize
async function init() {
    await loadLocations();
    setupEventListeners();
}

// Load available locations
async function loadLocations() {
    try {
        const response = await fetch('/api/locations');
        const data = await response.json();
        allLocations = data.locations;
        
        // Populate datalist for autocomplete
        locationSuggestions.innerHTML = allLocations
            .map(loc => `<option value="${loc}">`)
            .join('');
    } catch (err) {
        console.error('Failed to load locations:', err);
    }
}

// Setup event listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    locationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    listLocationsBtn.addEventListener('click', showLocationsModal);
    closeModal.addEventListener('click', hideLocationsModal);
    locationsList.addEventListener('click', (e) => {
        if (e.target === locationsList) hideLocationsModal();
    });
    
    // ESC key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('locationsList');
            if (modal && !modal.classList.contains('hidden')) {
                hideLocationsModal();
            }
        }
    });
}

// Handle search
async function handleSearch() {
    const locationName = locationInput.value.trim();
    
    if (!locationName) {
        showError('Please enter a location');
        return;
    }

    // Force hide modal if it's open
    const modal = document.getElementById('locationsList');
    if (modal && !modal.classList.contains('hidden')) {
        hideLocationsModal();
    }
    
    hideError();
    showLoading();
    hideRecommendations();

    try {
        // Geocode location
        const geocodeResponse = await fetch('/api/geocode', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            },
            body: JSON.stringify({ locationName })
        });

        if (!geocodeResponse.ok) {
            const errorData = await geocodeResponse.json();
            throw new Error(errorData.error || 'Location not found');
        }

        const { location } = await geocodeResponse.json();

        // Get recommendations
        const recResponse = await fetch('/api/recommendations', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            },
            body: JSON.stringify({ location })
        });

        if (!recResponse.ok) {
            throw new Error('Failed to get recommendations');
        }

        const result = await recResponse.json();
        displayRecommendations(result);
        
        // Scroll to results smoothly
        setTimeout(() => {
            recommendations.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

// Display recommendations
function displayRecommendations(result) {
    const { recommendations: recs, context: ctx } = result;

    // Clear previous recommendations
    recommendations.innerHTML = '';
    context.classList.add('hidden');

    // Show context
    document.getElementById('contextLocation').textContent = 
        ctx.spatial.neighborhood || 'Bangalore';
    
    const time = new Date(ctx.temporal.currentTime);
    document.getElementById('contextTime').textContent = 
        `${ctx.temporal.timeOfDay} (${time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })})`;
    
    context.classList.remove('hidden');

    // Show recommendations
    if (recs.length === 0) {
        recommendations.innerHTML = '<p style="text-align: center; color: #666;">No recommendations available at this time.</p>';
    } else {
        recommendations.innerHTML = recs.map((rec, index) => `
            <div class="recommendation-card">
                <div class="recommendation-header">
                    <div class="recommendation-number">${index + 1}</div>
                    <h2 class="recommendation-title">${rec.foodItem.name}</h2>
                </div>
                
                <p class="recommendation-description">
                    ${rec.foodItem.description}
                </p>
                
                <div class="recommendation-reasoning">
                    <span class="reasoning-label">💭 Why this fits:</span>
                    <p class="reasoning-text">${rec.reasoning}</p>
                </div>
                
                ${rec.locations.length > 0 ? `
                    <div class="recommendation-locations">
                        <span class="locations-label">📍 Where to find it:</span>
                        ${rec.locations.map(loc => `
                            <div class="location-item">
                                <div>
                                    <div class="location-name">${loc.placeName}</div>
                                    <div class="location-reason">${loc.relevanceReason}</div>
                                    ${loc.googleMapsUrl ? `
                                        <a href="${loc.googleMapsUrl}" target="_blank" class="maps-link">
                                            🗺️ Open in Google Maps
                                        </a>
                                    ` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    recommendations.classList.remove('hidden');
}

// Show locations modal
function showLocationsModal() {
    const modal = document.getElementById('locationsList');
    
    if (!modal) return;
    
    // Group locations by area type - matches backend data structure
    const locationGroups = {
        'Central / Commercial Areas': [
            'MG Road',
            'Brigade Road',
            'Church Street',
            'Commercial Street',
            'Cubbon Park'
        ],
        'Traditional South Bengaluru': [
            'VV Puram',
            'Basavanagudi',
            'Jayanagar',
            'Banashankari',
            'JP Nagar',
            'Chamarajpet'
        ],
        'Residential + Student Areas': [
            'BTM Layout',
            'Koramangala',
            'HSR Layout',
            'Indiranagar'
        ],
        'Old Market / Heritage Areas': [
            'Shivajinagar',
            'Mosque Road',
            'KR Market',
            'Chickpet',
            'Avenue Road'
        ],
        'North & West Bengaluru': [
            'Malleshwaram',
            'Rajajinagar',
            'Yeshwanthpur',
            'Vijayanagar',
            'Mahalakshmi Layout'
        ],
        'IT / Tech Corridor Areas': [
            'Whitefield',
            'Marathahalli',
            'Bellandur',
            'Hebbal',
            'Electronic City'
        ]
    };

    // Build grouped HTML
    let html = '';
    for (const [groupName, locations] of Object.entries(locationGroups)) {
        html += `
            <div class="location-group">
                <h3 class="location-group-title">${groupName}</h3>
                <div class="location-group-items">
                    ${locations.map(loc => `
                        <div class="location-chip" onclick="selectLocation('${loc}')">
                            ${loc}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    locationsGrid.innerHTML = html;
    modal.classList.remove('hidden');
}

// Hide locations modal
function hideLocationsModal() {
    const modal = document.getElementById('locationsList');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Select location from modal
window.selectLocation = function(location) {
    locationInput.value = location;
    hideLocationsModal();
    // Small delay to ensure modal is hidden before search
    setTimeout(() => {
        handleSearch();
    }, 100);
};

// UI helpers
function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
}

function hideError() {
    error.classList.add('hidden');
}

function hideRecommendations() {
    recommendations.classList.add('hidden');
    context.classList.add('hidden');
}

// Initialize app
init();
