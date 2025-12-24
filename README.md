# LLM Poem Generator with Sampling Techniques

A full-stack application demonstrating different text sampling techniques (Temperature, Top-K, Top-P) in Large Language Models for creative poetry generation.

## 🎯 Features

- **Three Sampling Techniques**:
  - **Temperature Sampling** (temp=1.5): High creativity and diversity
  - **Top-K Sampling** (simulated with temp=0.8, top_p=0.95): Balanced creativity
  - **Nucleus/Top-P Sampling** (top_p=0.9): Dynamic vocabulary adaptation

- **Multi-language Support**:
  - English
  - Tamil (தமிழ்)
  - Hindi (हिंदी)

- **Interactive UI**:
  - Generate individual poems or all three at once
  - Real-time loading states
  - Side-by-side comparison
  - Educational information panels

## 🏗️ Architecture

```
poem_generator/
├── backend/                 # Python Flask API
│   ├── app.py              # Main Flask application
│   └── requirements.txt    # Python dependencies
│
└── frontend/               # React application
    └── src/
        └── PoemGenerator.jsx   # Main React component
```

## 🚀 Setup Instructions

### Backend Setup (Python Flask)

1. **Navigate to backend directory**:
```bash
cd "/Users/Sharunikaa/LLM lab/poem_generator/backend"
```

2. **Create virtual environment**:
```bash
python -m venv venv
```

3. **Activate virtual environment**:
```bash
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

4. **Install dependencies**:
```bash
pip install -r requirements.txt
```

5. **Set up environment variables**:

**Option A: Interactive Setup (Recommended)**
```bash
python setup_env.py
```
Follow the prompts to enter your OpenAI API key and configure settings.

**Option B: Quick Setup with API Key**
```bash
python setup_env.py YOUR_API_KEY_HERE
```

**Option C: Manual Setup**
```bash
# Copy the example file
cp config_example.txt .env

# Edit .env and add your API key
nano .env  # or use any text editor
```

6. **Run the Flask server**:
```bash
python app.py
```

The backend will start on `http://localhost:5000`

**⚠️ Security Note**: Never commit your `.env` file to version control! It contains sensitive API keys.

### Frontend Setup (React)

1. **Navigate to frontend directory**:
```bash
cd "/Users/Sharunikaa/LLM lab/poem_generator/frontend"
```

2. **Install dependencies** (if not already done):
```bash
npm install
# or
yarn install
```

3. **Make sure you have these dependencies**:
```bash
npm install lucide-react
```

4. **Start the React development server**:
```bash
npm start
# or
yarn start
```

The frontend will start on `http://localhost:3000`

## 📡 API Endpoints

### Backend API

**Base URL**: `http://localhost:5000/api`

#### 1. Health Check
```
GET /api/health
```
Response:
```json
{
  "status": "healthy",
  "message": "Poem Generator API is running"
}
```

#### 2. Generate Single Poem
```
POST /api/generate-poem
```
Request body:
```json
{
  "topic": "sunset",
  "language": "english",
  "samplingMethod": "temperature"
}
```
Response:
```json
{
  "success": true,
  "poem": "Generated poem text...",
  "method": "temperature",
  "parameters": {
    "temperature": 1.5,
    "top_p": 1.0
  }
}
```

#### 3. Generate All Poems
```
POST /api/generate-all-poems
```
Request body:
```json
{
  "topic": "sunset",
  "language": "english"
}
```
Response:
```json
{
  "success": true,
  "poems": {
    "temperature": { "success": true, "poem": "..." },
    "topK": { "success": true, "poem": "..." },
    "topP": { "success": true, "poem": "..." }
  }
}
```

#### 4. Get Sampling Info
```
GET /api/sampling-info
```
Response: Information about all sampling techniques

## 🎓 Sampling Techniques Explained

### 1. Temperature Sampling (temp=1.5)
- **How it works**: Scales the logits before softmax
- **Effect**: Higher temperature → more random/creative
- **Use case**: When you want diverse, unexpected outputs
- **Formula**: `softmax(logits / temperature)`

### 2. Top-K Sampling (simulated)
- **How it works**: Only considers top K most likely tokens
- **Effect**: Balances creativity with coherence
- **Use case**: When you want moderate creativity
- **Note**: OpenAI doesn't directly support top_k, so we simulate with temp=0.8, top_p=0.95

### 3. Nucleus (Top-P) Sampling (p=0.9)
- **How it works**: Considers tokens until cumulative probability reaches p
- **Effect**: Dynamically adjusts vocabulary size based on context
- **Use case**: Natural, flowing text generation
- **Formula**: Select tokens where `cumsum(probs) <= p`

## 🔑 API Key Configuration

The application uses environment variables for secure API key management.

### Setting Up Your API Key

**Method 1: Interactive Setup (Easiest)**
```bash
cd backend
python setup_env.py
```
The script will guide you through:
- Entering your OpenAI API key
- Auto-generating a secure Flask secret key
- Configuring server settings

**Method 2: Quick Setup**
```bash
cd backend
python setup_env.py sk-proj-YOUR_API_KEY_HERE
```

**Method 3: Manual Setup**
1. Copy `config_example.txt` to `.env`
2. Edit `.env` and replace `your_openai_api_key_here` with your actual key
3. Optionally customize other settings

### Environment Variables

The `.env` file should contain:
```bash
OPENAI_API_KEY=your_actual_api_key      # Required
SECRET_KEY=your_secret_key              # Optional (auto-generated)
FLASK_ENV=development                   # Optional
FLASK_DEBUG=True                        # Optional
HOST=0.0.0.0                           # Optional
PORT=5000                              # Optional
```

### Security Best Practices

✅ **DO**:
- Keep `.env` file in `.gitignore`
- Use environment variables for all secrets
- Rotate API keys regularly
- Use different keys for development and production

❌ **DON'T**:
- Commit `.env` file to version control
- Share API keys in code or documentation
- Use production keys in development
- Hardcode secrets in source code

## 🧪 Testing

### Test Backend API

```bash
# Health check
curl http://localhost:5000/api/health

# Generate a poem
curl -X POST http://localhost:5000/api/generate-poem \
  -H "Content-Type: application/json" \
  -d '{"topic": "sunset", "language": "english", "samplingMethod": "temperature"}'
```

### Test Frontend

1. Open browser to `http://localhost:3000`
2. Enter a topic (e.g., "sunset")
3. Select a language
4. Click "Generate All Poems"
5. Compare the three different outputs

## 📊 Example Usage

### Example 1: Generate English Poem about Nature

**Input**:
- Topic: "forest"
- Language: English
- Method: Temperature Sampling

**Expected Output**: Creative, diverse poem with unexpected metaphors

### Example 2: Generate Tamil Poem about Love

**Input**:
- Topic: "காதல்" (love)
- Language: Tamil
- Method: Nucleus Sampling

**Expected Output**: Flowing Tamil poem with natural language

### Example 3: Compare All Methods

**Input**:
- Topic: "dreams"
- Language: English
- Click "Generate All Poems"

**Expected Output**: Three poems with different styles:
- Temperature: Most creative/diverse
- Top-K: Balanced
- Top-P: Natural flow

## 🛠️ Customization

### Change Model

In `backend/app.py`, line 73:
```python
model="gpt-3.5-turbo",  # Change to "gpt-4" for better quality
```

### Adjust Sampling Parameters

In `backend/app.py`, modify the parameters:
```python
# Temperature sampling
temperature = 1.5  # Try 0.7 for less random, 2.0 for more random

# Top-P sampling
top_p = 0.9  # Try 0.8 for less diversity, 0.95 for more
```

### Add More Languages

In `backend/app.py`:
```python
LANGUAGE_INSTRUCTIONS = {
    'english': 'Write a creative poem in English',
    'tamil': 'Write a creative poem in Tamil (தமிழ்)',
    'hindi': 'Write a creative poem in Hindi (हिंदी)',
    'spanish': 'Write a creative poem in Spanish',  # Add new language
}
```

In `frontend/src/PoemGenerator.jsx`:
```jsx
<select>
  <option value="english">English</option>
  <option value="tamil">Tamil</option>
  <option value="hindi">Hindi</option>
  <option value="spanish">Spanish</option>  {/* Add new option */}
</select>
```

## 🐛 Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError: No module named 'flask'`
**Solution**: Make sure virtual environment is activated and dependencies are installed:
```bash
source venv/bin/activate
pip install -r requirements.txt
```

**Problem**: `openai.error.AuthenticationError`
**Solution**: Check that your API key is valid and has credits

**Problem**: Port 5000 already in use
**Solution**: Change the port in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Use different port
```

### Frontend Issues

**Problem**: `Failed to fetch` error
**Solution**: Make sure backend is running on port 5000

**Problem**: CORS error
**Solution**: Backend already has CORS enabled. If issue persists, check browser console

**Problem**: Poems not displaying
**Solution**: Check browser console for errors and verify backend API responses

## 📝 Notes

- **API Costs**: Each poem generation costs OpenAI API credits
- **Rate Limits**: OpenAI has rate limits; avoid excessive requests
- **Model Choice**: GPT-3.5-turbo is faster and cheaper; GPT-4 is more creative but slower
- **Poem Length**: Currently set to 12-16 lines; adjust in prompts as needed

## 🚀 Deployment

### Backend Deployment (e.g., Heroku, Railway)

1. Add `Procfile`:
```
web: python backend/app.py
```

2. Add `runtime.txt`:
```
python-3.11.0
```

3. Set environment variables on hosting platform

### Frontend Deployment (e.g., Vercel, Netlify)

1. Build the React app:
```bash
npm run build
```

2. Update API_URL in `PoemGenerator.jsx` to production backend URL

3. Deploy the `build` folder

## 📚 Learning Resources

- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Temperature Sampling Explained](https://huggingface.co/blog/how-to-generate)
- [Top-K and Top-P Sampling](https://towardsdatascience.com/how-to-sample-from-language-models-682bceb97277)

## 🤝 Contributing

Feel free to:
- Add more sampling techniques
- Improve the UI/UX
- Add more languages
- Optimize the prompts
- Add poem export functionality

---

**Built with**: Python Flask, React, OpenAI GPT-3.5, Tailwind CSS

**Purpose**: Educational demonstration of LLM sampling techniques

