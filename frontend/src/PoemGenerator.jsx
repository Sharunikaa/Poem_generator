import React, { useState } from 'react';
import { Sparkles, Info, Loader2 } from 'lucide-react';

const PoemGenerator = () => {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('english');
  const [poemLength, setPoemLength] = useState('medium');
  const [poems, setPoems] = useState({
    temperature: null,
    topK: null,
    topP: null
  });
  const [loading, setLoading] = useState({
    temperature: false,
    topK: false,
    topP: false
  });
  const [showInfo, setShowInfo] = useState(false);
  const [error, setError] = useState(null);

  // Backend API URL
  const API_URL = 'http://localhost:5000/api';

  const generatePoem = async (samplingMethod) => {
    if (!topic.trim()) {
      alert('Please enter a topic for the poem!');
      return;
    }

    setLoading(prev => ({ ...prev, [samplingMethod]: true }));
    setError(null);

    try {
      const response = await fetch(`${API_URL}/generate-poem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic,
          language: language,
          samplingMethod: samplingMethod,
          poemLength: poemLength
        })
      });

      const data = await response.json();

      if (data.success) {
        setPoems(prev => ({
          ...prev,
          [samplingMethod]: data.poem
        }));
      } else {
        setPoems(prev => ({
          ...prev,
          [samplingMethod]: `Error: ${data.error}`
        }));
      }
    } catch (error) {
      console.error(`Error generating poem with ${samplingMethod}:`, error);
      setPoems(prev => ({
        ...prev,
        [samplingMethod]: `Error: Unable to connect to server. Make sure the backend is running.`
      }));
      setError('Unable to connect to backend server. Please ensure it is running on port 5000.');
    } finally {
      setLoading(prev => ({ ...prev, [samplingMethod]: false }));
    }
  };

  const generateAllPoems = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic for the poem!');
      return;
    }
    
    setPoems({ temperature: null, topK: null, topP: null });
    setError(null);
    setLoading({ temperature: true, topK: true, topP: true });

    try {
      const response = await fetch(`${API_URL}/generate-all-poems`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic,
          language: language,
          poemLength: poemLength
        })
      });

      const data = await response.json();

      if (data.success) {
        const newPoems = {};
        for (const [method, result] of Object.entries(data.poems)) {
          newPoems[method] = result.success ? result.poem : `Error: ${result.error}`;
        }
        setPoems(newPoems);
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error('Error generating all poems:', error);
      setError('Unable to connect to backend server. Please ensure it is running on port 5000.');
    } finally {
      setLoading({ temperature: false, topK: false, topP: false });
    }
  };

  const clearAll = () => {
    setPoems({ temperature: null, topK: null, topP: null });
    setTopic('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              LLM Poem Generation System
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Compare different text sampling techniques in creative poetry generation
          </p>
          
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-lg">
            <strong className="font-bold">Error: </strong>
            <span>{error}</span>
          </div>
        )}

        {/* Info Button */}
        <div className="mb-6 text-center">
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <Info className="w-4 h-4" />
            {showInfo ? 'Hide' : 'Show'} Sampling Technique Info
          </button>
        </div>

        {/* Info Panel */}
        {showInfo && (
          <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border-2 border-blue-200">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">Sampling Techniques Explained</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <h4 className="font-bold text-red-700 mb-2">🌡️ Temperature Sampling</h4>
                <p className="text-sm text-gray-700 mb-2">
                  Controls randomness. Higher temperature (1.5) = more creative and diverse outputs. 
                  Lower temperature = more focused and deterministic.
                </p>
                <p className="text-xs text-gray-600 font-mono">
                  Parameters: temp=1.5, top_p=1.0
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-bold text-green-700 mb-2">🎯 Top-K Sampling</h4>
                <p className="text-sm text-gray-700 mb-2">
                  Limits selection to K=40 most likely tokens. Provides moderate creativity 
                  while maintaining coherence and avoiding unlikely words.
                </p>
                <p className="text-xs text-gray-600 font-mono">
                  Parameters: temp=0.8, top_k=40
                </p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-bold text-blue-700 mb-2">🎪 Nucleus (Top-p) Sampling</h4>
                <p className="text-sm text-gray-700 mb-2">
                  Dynamically adjusts vocabulary size. Selects tokens with cumulative probability 
                  of 90%, adapting to context for natural creativity.
                </p>
                <p className="text-xs text-gray-600 font-mono">
                  Parameters: temp=1.0, top_p=0.9
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Poem Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., sunset, love, nature, dreams..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="english">English</option>
                <option value="tamil">Tamil (தமிழ்)</option>
                <option value="hindi">Hindi (हिंदी)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Poem Length
              </label>
              <select
                value={poemLength}
                onChange={(e) => setPoemLength(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="short">Short (8-12 lines)</option>
                <option value="medium">Medium (16-20 lines)</option>
                <option value="long">Long (24-32 lines)</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-3 mt-4">
            <button
              onClick={generateAllPoems}
              disabled={Object.values(loading).some(l => l)}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
            >
              {Object.values(loading).some(l => l) ? 'Generating...' : 'Generate All Poems'}
            </button>
            <button
              onClick={clearAll}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Poems Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Temperature Sampling */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border-t-4 border-red-500">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4">
              <h3 className="text-xl font-bold text-white">Temperature Sampling</h3>
              <p className="text-red-100 text-sm">High creativity (temp=1.5)</p>
            </div>
            <div className="p-6 max-h-[600px] overflow-y-auto">
              {loading.temperature ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-red-500 mb-2" />
                  <p className="text-gray-500">Generating poem...</p>
                </div>
              ) : poems.temperature ? (
                <pre className="whitespace-pre-wrap font-serif text-gray-800 leading-relaxed">
                  {poems.temperature}
                </pre>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 mb-4">No poem generated yet</p>
                  <button
                    onClick={() => generatePoem('temperature')}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Generate
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Top-K Sampling */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border-t-4 border-green-500">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4">
              <h3 className="text-xl font-bold text-white">Top-K Sampling</h3>
              <p className="text-green-100 text-sm">Balanced (temp=0.8, top_k=40)</p>
            </div>
            <div className="p-6 max-h-[600px] overflow-y-auto">
              {loading.topK ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-green-500 mb-2" />
                  <p className="text-gray-500">Generating poem...</p>
                </div>
              ) : poems.topK ? (
                <pre className="whitespace-pre-wrap font-serif text-gray-800 leading-relaxed">
                  {poems.topK}
                </pre>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 mb-4">No poem generated yet</p>
                  <button
                    onClick={() => generatePoem('topK')}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Generate
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Nucleus Sampling */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border-t-4 border-blue-500">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-4">
              <h3 className="text-xl font-bold text-white">Nucleus (Top-p) Sampling</h3>
              <p className="text-blue-100 text-sm">Dynamic (p=0.9)</p>
            </div>
            <div className="p-6 max-h-[600px] overflow-y-auto">
              {loading.topP ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
                  <p className="text-gray-500">Generating poem...</p>
                </div>
              ) : poems.topP ? (
                <pre className="whitespace-pre-wrap font-serif text-gray-800 leading-relaxed">
                  {poems.topP}
                </pre>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 mb-4">No poem generated yet</p>
                  <button
                    onClick={() => generatePoem('topP')}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Generate
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          
        </div>
      </div>
    </div>
  );
};

export default PoemGenerator;

