# FITTRACK — Enhanced Final UI

FITTRACK is a Smart Fitness & Workout Management System built with Node.js, Express and MongoDB.

## What's new in this version
- Professional FITTRACK logo and branded sidebar
- Creative dark/light theme switcher
- Dashboard with 6 key metrics
- Weekly activity analytics and workout-category mix
- Fitness score and goal progress indicators
- Workout streak, total minutes and average calorie analytics
- AI-style personalized fitness assistant panel
- 8 workout programs / options
- 24 seeded exercises with difficulty, muscle group, equipment and instructions
- YouTube tutorial link for every exercise
- Search and difficulty filtering for exercises
- Existing workout timer preserved: Start / Pause / Reset and exercise timer shortcuts
- Water tracking with configurable daily goal
- Workout history and date filter
- Achievements / milestones
- Expanded fitness tips library
- Responsive sidebar and mobile layout

## Run locally
1. Copy your working `.env` from the previous project into this folder. Do not delete it.
2. Open the project folder in VS Code.
3. Install dependencies:
   `npm install`
4. Seed exercises (recommended after updating the project):
   `node backend/seed.js`
5. Start the server:
   `npm start`
6. Open `http://localhost:5000`

### Environment variables
Use your existing values for:
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`

Never publish the real `.env` file to GitHub.
