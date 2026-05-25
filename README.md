# Kitchen Muse: AI-Powered Personal Recipe Creator

Kitchen Muse is a comprehensive mobile application that uses AI to help you create delicious recipes from the ingredients you already have, while reducing food waste and promoting sustainability.

## Features

### Core Features
- **AI Recipe Generation:** Get personalized recipes based on your available ingredients, dietary preferences, cuisine choice, and meal type
- **Smart Inventory Management:** Track your pantry items with expiration dates and get alerts for expiring items
- **Visual Recognition:** Scan your fridge using your phone camera to automatically detect and list ingredients
- **Recipe Persistence:** Save your favorite generated recipes for later
- **User Authentication:** Secure email/password authentication with JWT tokens

### User Experience
- **Personalized Preferences:** Set dietary preferences (vegan, keto, gluten-free, etc.), allergies, favorite cuisines, and health goals
- **Sustainability Focus:** App prioritizes recipes that use items near their expiry date
- **Modern UI:** Beautiful, appetizing interface with intuitive navigation
- **Pull-to-Refresh:** Easy data refresh across all screens
- **Offline Support:** Local storage for authentication persistence

## Tech Stack

### Frontend (Mobile App)
- **Framework:** React Native with Expo SDK 52
- **Language:** TypeScript
- **Navigation:** React Navigation (Stack + Bottom Tabs)
- **Styling:** Styled Components
- **State Management:** React Context API
- **Storage:** AsyncStorage
- **Camera:** Expo Camera, Expo Image Picker

### Backend (API Server)
- **Runtime:** Node.js with Express
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken) + bcryptjs for password hashing
- **HTTP Client:** Axios

### AI & External APIs
- **Recipe Generation:** OpenAI GPT-4 Turbo
- **Recipe Images:** OpenAI DALL-E 3
- **Ingredient Detection:** Google Cloud Vision API

## Project Structure

```
kitchen-muse/
├── apps/
│   ├── mobile/                 # React Native mobile app
│   │   ├── src/
│   │   │   ├── api/           # API client with auth
│   │   │   ├── components/    # Reusable UI components
│   │   │   ├── context/       # React Context (Auth)
│   │   │   ├── navigation/    # Navigation configuration
│   │   │   ├── screens/       # App screens
│   │   │   ├── theme/         # Theme configuration
│   │   │   ├── types/         # TypeScript types
│   │   │   └── utils/         # Utility functions
│   │   └── App.tsx            # App entry point
│   │
│   └── server/                 # Node.js backend
│       └── src/
│           ├── middleware/     # Auth & validation
│           ├── models/         # MongoDB schemas
│           ├── routes/         # API routes
│           ├── services/       # Business logic (AI)
│           └── index.ts        # Server entry point
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### User Profile
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update profile
- `PUT /api/users/me/preferences` - Update dietary preferences

### Recipes
- `POST /api/recipes/generate` - Generate recipe with AI
- `POST /api/recipes/detect-ingredients` - Detect ingredients from image
- `POST /api/recipes` - Save a recipe
- `GET /api/recipes` - List saved recipes (with pagination)
- `GET /api/recipes/recent` - Get recent recipes
- `GET /api/recipes/:id` - Get single recipe
- `PUT /api/recipes/:id` - Update recipe
- `PATCH /api/recipes/:id/favorite` - Toggle favorite
- `DELETE /api/recipes/:id` - Delete recipe

### Inventory
- `POST /api/inventory` - Add inventory item
- `GET /api/inventory` - List inventory (with filters)
- `GET /api/inventory/:id` - Get single item
- `PUT /api/inventory/:id` - Update item
- `DELETE /api/inventory/:id` - Delete item
- `POST /api/inventory/bulk` - Bulk add items

## Setup Instructions

### Prerequisites
- Node.js v18 or higher
- MongoDB (local installation or MongoDB Atlas)
- Expo Go app on your mobile device
- OpenAI API key
- Google Cloud Vision API key (for ingredient detection)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd apps/server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in `apps/server/`:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/kitchen-muse
   JWT_SECRET=your-secure-random-secret-key-here
   OPENAI_API_KEY=sk-your-openai-api-key
   GOOGLE_VISION_API_KEY=your-google-vision-api-key
   NODE_ENV=development
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. The server will be running at `http://localhost:5001`

### Mobile App Setup

1. Navigate to the mobile directory:
   ```bash
   cd apps/mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start Expo:
   ```bash
   npm start
   ```

4. Scan the QR code with:
   - **iOS:** Camera app or Expo Go
   - **Android:** Expo Go app

### API Keys Setup

#### OpenAI API
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an account and navigate to API Keys
3. Generate a new API key
4. Add to your `.env` as `OPENAI_API_KEY`

#### Google Cloud Vision API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Cloud Vision API
4. Create credentials (API Key)
5. Add to your `.env` as `GOOGLE_VISION_API_KEY`

#### MongoDB
- **Local:** Install MongoDB and use `mongodb://localhost:27017/kitchen-muse`
- **Atlas:** Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and use the connection string

## Running in Production

### Backend
```bash
cd apps/server
npm run build
npm start
```

### Mobile (Build)
```bash
cd apps/mobile
npx expo build:android  # For Android
npx expo build:ios      # For iOS
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 5001) | No |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret for JWT signing | Yes |
| `OPENAI_API_KEY` | OpenAI API key for recipe generation | Yes |
| `GOOGLE_VISION_API_KEY` | Google Cloud Vision API key | Yes |
| `NODE_ENV` | Environment (development/production) | No |

## Testing

The app includes placeholder endpoints and development mode features:
- In development mode, the backend allows unauthenticated requests with a simulated user
- Test the API using tools like Postman or curl

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for learning or building your own recipe app!
