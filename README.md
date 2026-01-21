# 🌍 AI-Powered Travel Planner

A full-stack AI-powered travel planning application that generates personalized, day-wise travel itineraries based on user preferences. Built with React frontend and FastAPI backend.

## ✨ Features

- **AI-Powered Itineraries**: Generate personalized travel plans using advanced AI
- **Smart Recommendations**: Discover attractions based on your interests and budget
- **Interactive UI**: Modern, responsive design with smooth animations
- **Real-time Data**: Integration with Google Places and weather APIs
- **Budget Optimization**: Cost-aware planning for any budget level
- **Multiple Travel Styles**: Solo, couple, family, or friends trips

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Python 3.8+
- API Keys (optional for basic functionality):
  - OpenAI API key
  - Google Places API key
  - OpenWeather API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-travel-planner
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your API keys (optional - app works with mock data)
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   python -m uvicorn main:app --reload --port 8000
   ```

2. **Start the frontend development server**
   ```bash
   # In the root directory
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
ai-travel-planner/
├── src/                    # React frontend
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── services/          # API service layer
│   └── main.jsx           # App entry point
├── backend/               # FastAPI backend
│   ├── services/          # Business logic services
│   │   ├── ai_service.py      # AI itinerary generation
│   │   ├── places_service.py  # Google Places integration
│   │   └── weather_service.py # Weather data service
│   └── main.py            # FastAPI app
├── public/                # Static assets
└── package.json           # Frontend dependencies
```

## 🎯 Core Components

### Frontend (React + Vite)

- **HomePage**: Hero section and trip planning form
- **ItineraryPage**: Generated itinerary display with day-wise breakdown
- **TripPlannerForm**: User input form with preferences
- **ItineraryDay**: Expandable day cards with activities
- **LoadingSpinner**: Animated loading state

### Backend (FastAPI + Python)

- **AI Service**: OpenAI integration for itinerary generation
- **Places Service**: Google Places API for real attraction data
- **Weather Service**: OpenWeather API for weather information
- **Fallback System**: Mock data when APIs are unavailable

## 🔧 Configuration

### API Keys Setup

1. **OpenAI API** (for AI-generated itineraries)
   - Get key from: https://platform.openai.com/api-keys
   - Add to `backend/.env`: `OPENAI_API_KEY=your_key_here`

2. **Google Places API** (for real places data)
   - Enable at: https://console.cloud.google.com/
   - Add to `backend/.env`: `GOOGLE_PLACES_API_KEY=your_key_here`

3. **OpenWeather API** (for weather information)
   - Get key from: https://openweathermap.org/api
   - Add to `backend/.env`: `OPENWEATHER_API_KEY=your_key_here`

**Note**: The app works without API keys using intelligent mock data!

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion powered transitions
- **Modern Styling**: Tailwind CSS with custom components
- **Interactive Elements**: Expandable cards, hover effects
- **Loading States**: Engaging loading animations
- **Error Handling**: Graceful fallbacks and user feedback

## 🔄 API Endpoints

- `POST /generate-itinerary` - Generate AI-powered travel itinerary
- `GET /places` - Fetch places data for a destination
- `GET /weather` - Get weather information
- `GET /health` - Service health check

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy the 'dist' folder
```

### Backend (Railway/Heroku)
```bash
cd backend
# Set environment variables in your hosting platform
# Deploy with Python/FastAPI configuration
```

## 🛠️ Development

### Adding New Features

1. **Frontend Components**: Add to `src/components/`
2. **API Services**: Extend `src/services/api.js`
3. **Backend Endpoints**: Add to `backend/main.py`
4. **New Services**: Create in `backend/services/`

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow the existing color scheme (primary blues, travel colors)
- Maintain responsive design patterns
- Add smooth transitions for interactive elements

## 📱 Mobile Responsiveness

The app is fully responsive with:
- Mobile-first design approach
- Touch-friendly interface elements
- Optimized layouts for all screen sizes
- Fast loading on mobile networks

## 🔒 Security & Best Practices

- Environment variables for sensitive data
- Input validation and sanitization
- CORS configuration for API security
- Error handling without exposing internals
- Rate limiting ready for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenAI for AI capabilities
- Google Places API for location data
- OpenWeather for weather information
- Framer Motion for animations
- Tailwind CSS for styling

---

**Built with ❤️ for travelers who love technology**