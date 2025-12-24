"""
Flask Backend for LLM Poem Generator
Supports Temperature, Top-K, and Top-P sampling techniques
Now using Google Gemini API
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from typing import Dict, Optional
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Configure Flask app
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', os.urandom(24).hex())
app.config['DEBUG'] = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'

# Enable CORS for React frontend
CORS(app)

# Google Gemini API Configuration
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

if not GEMINI_API_KEY:
    raise ValueError(
        "GEMINI_API_KEY not found in environment variables. "
        "Please create a .env file with your API key. "
        "See config_example.txt for reference."
    )

# Configure Gemini
genai.configure(api_key=GEMINI_API_KEY)

# Language instructions mapping
LANGUAGE_INSTRUCTIONS = {
    'english': 'Write a creative poem in English',
    'tamil': 'Write a creative poem in Tamil (தமிழ்)',
    'hindi': 'Write a creative poem in Hindi (हिंदी)'
}

def generate_poem_with_sampling(
    topic: str,
    language: str,
    sampling_method: str,
    poem_length: str = "medium"
) -> Dict[str, str]:
    """
    Generate a poem using specified sampling technique with Google Gemini
    
    Args:
        topic: The topic/theme for the poem
        language: Language for the poem (english, tamil, hindi)
        sampling_method: Sampling technique (temperature, topK, topP)
        poem_length: Length of poem (short, medium, long)
    
    Returns:
        Dictionary with poem text or error message
    """
    try:
        # Default parameters
        temperature = 1.0
        top_p = 1.0
        top_k = 40
        
        # Determine poem specifications based on length
        length_specs = {
            "short": {
                "lines": "8-12 lines",
                "words": "approximately 80-120 words",
                "max_tokens": 3000
            },
            "medium": {
                "lines": "16-20 lines",
                "words": "approximately 150-200 words",
                "max_tokens": 5000
            },
            "long": {
                "lines": "24-32 lines",
                "words": "approximately 250-350 words",
                "max_tokens": 8000
            }
        }
        
        specs = length_specs.get(poem_length, length_specs["medium"])
        
        # Get language instruction
        lang_instruction = LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS['english'])
        
        # Configure sampling based on method
        if sampling_method == 'temperature':
            temperature = 1.5

            prompt = (
                f"{lang_instruction} about \"{topic}\". "
                f"Generate a COMPLETE poem with exactly {specs['lines']} ({specs['words']}). "
                f"Use HIGH temperature sampling for creative, diverse, and unexpected word choices. "
                f"Be imaginative and bold with vocabulary. "
                f"\n\nCRITICAL REQUIREMENTS:\n"
                f"1. Write the FULL poem from beginning to end\n"
                f"2. Include a proper conclusion and ending\n"
                f"3. Do NOT stop mid-sentence or mid-stanza\n"
                f"4. Ensure the poem feels complete and finished\n"
                f"5. End with a strong final line that provides closure"
            )
        elif sampling_method == 'topK':

            top_k = 40
            prompt = (
                f"{lang_instruction} about \"{topic}\". "
                f"Generate a COMPLETE poem with exactly {specs['lines']} ({specs['words']}). "
                f"Use Top-K sampling (k=40) for moderate creativity with predictability. "
                f"Balance creativity with coherence. "
                f"\n\nCRITICAL REQUIREMENTS:\n"
                f"1. Write the FULL poem from beginning to end\n"
                f"2. Include a proper conclusion and ending\n"
                f"3. Do NOT stop mid-sentence or mid-stanza\n"
                f"4. Ensure the poem feels complete and finished\n"
                f"5. End with a strong final line that provides closure"
            )
        elif sampling_method == 'topP':
            top_p = 0.9

            prompt = (
                f"{lang_instruction} about \"{topic}\". "
                f"Generate a COMPLETE poem with exactly {specs['lines']} ({specs['words']}). "
                f"Use Nucleus (Top-p) sampling (p=0.9) for dynamic vocabulary adaptation. "
                f"Create a flowing, naturally creative poem. "
                f"\n\nCRITICAL REQUIREMENTS:\n"
                f"1. Write the FULL poem from beginning to end\n"
                f"2. Include a proper conclusion and ending\n"
                f"3. Do NOT stop mid-sentence or mid-stanza\n"
                f"4. Ensure the poem feels complete and finished\n"
                f"5. End with a strong final line that provides closure"
            )
        else:
            return {"error": f"Unknown sampling method: {sampling_method}"}
        
        # Configure generation parameters
        generation_config = genai.types.GenerationConfig(
            temperature=temperature,
            top_p=top_p,
            top_k=top_k,
            max_output_tokens=specs['max_tokens'],
        )
        
        # Create model
        model = genai.GenerativeModel(
            model_name='gemini-2.5-flash',
            generation_config=generation_config
        )
        
        # Generate poem
        response = model.generate_content(prompt)
        
        poem_text = response.text.strip()
        
        return {
            "success": True,
            "poem": poem_text,
            "method": sampling_method,
            "length": poem_length,
            "parameters": {
                "temperature": temperature,
                "top_p": top_p,
                "top_k": top_k,
                "max_tokens": specs['max_tokens']
            }
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "Poem Generator API is running"
    })

@app.route('/api/generate-poem', methods=['POST'])
def generate_poem():
    """
    Generate a poem with specified sampling technique
    
    Request body:
    {
        "topic": "sunset",
        "language": "english",
        "samplingMethod": "temperature",
        "poemLength": "medium"
    }
    """
    try:
        data = request.get_json()
        
        # Validate input
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        topic = data.get('topic', '').strip()
        language = data.get('language', 'english')
        sampling_method = data.get('samplingMethod', 'temperature')
        poem_length = data.get('poemLength', 'medium')
        
        if not topic:
            return jsonify({"error": "Topic is required"}), 400
        
        if language not in LANGUAGE_INSTRUCTIONS:
            return jsonify({"error": f"Unsupported language: {language}"}), 400
        
        if sampling_method not in ['temperature', 'topK', 'topP']:
            return jsonify({"error": f"Invalid sampling method: {sampling_method}"}), 400
        
        if poem_length not in ['short', 'medium', 'long']:
            return jsonify({"error": f"Invalid poem length: {poem_length}"}), 400
        
        # Generate poem
        result = generate_poem_with_sampling(topic, language, sampling_method, poem_length)
        
        if result.get('success'):
            return jsonify(result), 200
        else:
            return jsonify(result), 500
            
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500

@app.route('/api/generate-all-poems', methods=['POST'])
def generate_all_poems():
    """
    Generate poems with all three sampling techniques
    
    Request body:
    {
        "topic": "sunset",
        "language": "english",
        "poemLength": "medium"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        topic = data.get('topic', '').strip()
        language = data.get('language', 'english')
        poem_length = data.get('poemLength', 'medium')
        
        if not topic:
            return jsonify({"error": "Topic is required"}), 400
        
        if poem_length not in ['short', 'medium', 'long']:
            return jsonify({"error": f"Invalid poem length: {poem_length}"}), 400
        
        # Generate poems with all three methods
        results = {}
        for method in ['temperature', 'topK', 'topP']:
            result = generate_poem_with_sampling(topic, language, method, poem_length)
            results[method] = result
        
        return jsonify({
            "success": True,
            "poems": results
        }), 200
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500

@app.route('/api/sampling-info', methods=['GET'])
def sampling_info():
    """Get information about sampling techniques"""
    return jsonify({
        "techniques": {
            "temperature": {
                "name": "Temperature Sampling",
                "description": "Controls randomness. Higher temperature (1.5) = more creative and diverse outputs. Lower temperature = more focused and deterministic.",
                "parameters": {"temperature": 1.5, "top_p": 1.0, "top_k": 0},
                "icon": "🌡️"
            },
            "topK": {
                "name": "Top-K Sampling",
                "description": "Limits selection to K=40 most likely tokens. Provides moderate creativity while maintaining coherence and avoiding unlikely words.",
                "parameters": {"temperature": 0.8, "top_p": 1.0, "top_k": 40},
                "icon": "🎯",
                "note": "Gemini natively supports top_k sampling"
            },
            "topP": {
                "name": "Nucleus (Top-p) Sampling",
                "description": "Dynamically adjusts vocabulary size. Selects tokens with cumulative probability of 90%, adapting to context for natural creativity.",
                "parameters": {"temperature": 1.0, "top_p": 0.9, "top_k": 0},
                "icon": "🎪"
            }
        }
    })

if __name__ == '__main__':
    # Get configuration from environment variables
    host = os.getenv('HOST', '0.0.0.0')
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    print("=" * 80)
    print("🚀 Starting Poem Generator API Server (Google Gemini)")
    print("=" * 80)
    print(f"📍 Server running on: http://{host}:{port}")
    print(f"🔧 Debug mode: {debug}")
    print(f"🔑 Gemini API Key: {'✅ Loaded' if GEMINI_API_KEY else '❌ Missing'}")
    print(f"🤖 Model: gemini-2.5-flash")
    print(f"🔗 API endpoints:")
    print(f"   - GET  /api/health")
    print(f"   - POST /api/generate-poem")
    print(f"   - POST /api/generate-all-poems")
    print(f"   - GET  /api/sampling-info")
    print("=" * 80)
    
    app.run(debug=debug, host=host, port=port)

