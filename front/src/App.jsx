import React, { useState } from "react";

const Toast = ({ message, type }) => (
  <div className={`fixed bottom-5 right-5 px-6 py-3 rounded-lg shadow-xl z-50 text-white transform transition-all duration-300 ease-in-out ${type === "error" ? "bg-gradient-to-r from-red-500 to-red-600" : "bg-gradient-to-r from-green-500 to-green-600"} backdrop-blur-sm border border-white border-opacity-20`}>
    <div className="flex items-center space-x-2">
      <span className="text-lg">{type === "error" ? "❌" : "✅"}</span>
      <span className="font-medium">{message}</span>
    </div>
  </div>
);

function App() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [generatedContent, setGeneratedContent] = useState({
    variants: [],
    hashtags: [],
    suggested_image_prompt: ""
  });
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [status, setStatus] = useState('');

  const showToast = (message, type = "success") => {
    setToast({message, type});
    setTimeout(() => setToast(null), 2000);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Content copied!");
    } catch (err) {
      showToast("Error occurred while copying", "error");
    }
  };

  const handleLinkedInLogin = () => {
    window.location.href = 'http://localhost:5000/linkedin/login';
  };

  const handleLinkedInPost = async () => {
    setStatus("Posting to LinkedIn...");
  try {
    if (!generatedContent.variants.length) {
      alert("⚠️ No content available to post.");
    }

    const contentToPost = generatedContent.variants[0];

    const response = await fetch("http://localhost:5000/linkedin/post", {method: "POST", headers: {"Content-Type": "application/json",}, body: JSON.stringify({text: contentToPost}), credentials: "include",});
    const data = await response.json();
    setStatus(data.message || "Posted to LinkedIn!")
    console.log(data);
    alert(data.message);
    

    if (response.ok) {
      alert("✅ Posted to LinkedIn successfully!");
    } else {
      alert("❌ Failed to post: " + data.error);
    }
  } catch (error) {
    console.error("Error posting to LinkedIn:", error);
    setStatus("Error posting to LinkedIn.")
    alert("⚠️ Error posting to LinkedIn.");
  }
}

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setGeneratedContent({ variants: [], hashtags: [], suggested_image_prompt: ""});

    try {
      const res = await fetch("http://127.0.0.1:5000/api/generate", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({topic, tone}),});
      const data = await res.json();

      const result = data?.result || {};
      
      setGeneratedContent({
        variants: result?.variants || [],
        hashtags: result?.hashtags || [],
        suggested_image_prompt: result?.suggested_image_prompt || ""
      });
    } catch (err) {
      console.error("Error generating content:", err);
      setError("Failed to fetch content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white" : "bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-gray-900"} min-h-screen p-6 transition-all duration-500`}>
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-20 w-72 h-72 ${darkMode ? "bg-purple-500" : "bg-blue-200"} rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse`}></div>
        <div className={`absolute top-40 right-20 w-72 h-72 ${darkMode ? "bg-blue-500" : "bg-purple-200"} rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000`}></div>
        <div className={`absolute -bottom-20 left-20 w-72 h-72 ${darkMode ? "bg-indigo-500" : "bg-indigo-200"} rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000`}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
        <div className={`backdrop-blur-lg shadow-2xl rounded-3xl p-8 max-w-2xl w-full space-y-8 ${darkMode ? "bg-gray-800 bg-opacity-40 border border-gray-700" : "bg-white bg-opacity-70 border border-white"} transform hover:scale-105 transition-all duration-300`}>
          
          {/* Header */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full ${darkMode ? "bg-gradient-to-r from-purple-500 to-blue-500" : "bg-gradient-to-r from-blue-500 to-purple-500"} flex items-center justify-center transform rotate-12`}>
                <span className="text-white text-xl">🚀</span>
              </div>
              <h1 className={`text-3xl font-bold bg-gradient-to-r ${darkMode ? "from-purple-400 to-blue-400" : "from-blue-600 to-purple-600"} bg-clip-text text-transparent`}>
                Influence OS Agent
              </h1>
            </div>
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className={`px-4 py-2 rounded-full border-2 ${darkMode ? "border-purple-400 hover:bg-purple-400" : "border-blue-400 hover:bg-blue-400"} cursor-pointer hover:text-white transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105`}
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          {/* Form */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-lg font-semibold">✨ Topic</label>
              <input 
                type="text" 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
                className={`w-full border-2 ${darkMode ? "border-gray-600 bg-gray-700 focus:border-purple-400" : "border-gray-200 bg-white focus:border-blue-400"} rounded-xl px-4 py-3 text-lg transition-all duration-300 focus:outline-none focus:ring-4 ${darkMode ? "focus:ring-purple-400" : "focus:ring-blue-400"} focus:ring-opacity-20 shadow-lg hover:shadow-xl backdrop-blur-sm`} 
                placeholder="Enter your topic, e.g. AI in marketing" 
              />
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold">🎭 Tone</label>
              <select 
                value={tone} 
                onChange={(e) => setTone(e.target.value)} 
                className={`w-full border-2 ${darkMode ? "border-gray-600 bg-gray-700 focus:border-purple-400" : "border-gray-200 bg-white focus:border-blue-400"} rounded-xl px-4 py-3 text-lg cursor-pointer transition-all duration-300 focus:outline-none focus:ring-4 ${darkMode ? "focus:ring-purple-400" : "focus:ring-blue-400"} focus:ring-opacity-20 shadow-lg hover:shadow-xl backdrop-blur-sm`}
              >
                <option value="professional" className="dark:text-black">🏢 Professional</option>
                <option value="friendly" className="dark:text-black">😊 Friendly</option>
                <option value="funny" className="dark:text-black">😄 Funny</option>
                <option value="casual" className="dark:text-black">🌊 Casual</option>
              </select>
            </div>

            <button 
              type="button"
              onClick={handleSubmit} 
              className={`w-full py-4 rounded-xl text-lg font-bold cursor-pointer transition-all duration-300 transform hover:scale-105 ${loading ? "opacity-70 cursor-not-allowed" : "hover:shadow-2xl"} ${darkMode ? "bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600" : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"} text-white shadow-xl disabled:opacity-50`} 
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Generating Magic...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <span>✨</span>
                  <span>Generate Content</span>
                  <span>🚀</span>
                </div>
              )}
            </button>
          </div>

          {/* Results Section */}
          <div className={`border-2 ${darkMode ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-white"} bg-opacity-50 backdrop-blur-sm rounded-2xl p-6 shadow-xl transition-all duration-300`}>
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">🎯</span>
              <h2 className="text-xl font-bold">Generated Content</h2>
            </div>

            {error && (
              <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-xl shadow-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">⚠️</span>
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            {!error && !loading && (
              <div className="space-y-6">
                {generatedContent.variants.length > 0 && (
                  <div className={`p-4 rounded-xl ${darkMode ? "bg-gray-600" : "bg-gray-50"} bg-opacity-50 backdrop-blur-sm border ${darkMode ? "border-gray-500" : "border-gray-200"}`}>
                    <h3 className="font-bold text-lg mb-3 flex items-center space-x-2">
                      <span className="text-xl">📝</span>
                      <span>Content Variants</span>
                    </h3>
                    <div className="space-y-3">
                      {generatedContent.variants.map((text, index) => (
                        <div key={index} className={`p-3 rounded-lg ${darkMode ? "bg-gray-700" : "bg-white"} shadow-md border ${darkMode ? "border-gray-600" : "border-gray-200"} hover:shadow-lg transition-all duration-300`}>
                          <div className="flex justify-between items-start space-x-3">
                            <span className="flex-1 text-sm leading-relaxed">{text}</span>
                            <button 
                              onClick={() => copyToClipboard(text)} 
                              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all duration-300 hover:shadow-md transform hover:scale-105 ${darkMode ? "bg-purple-500 hover:bg-purple-600" : "bg-blue-500 hover:bg-blue-600"} text-white`}
                            >
                              📋 Copy
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {generatedContent.hashtags.length > 0 && (
                  <div className={`p-4 rounded-xl ${darkMode ? "bg-gray-600" : "bg-gray-50"} bg-opacity-50 backdrop-blur-sm border ${darkMode ? "border-gray-500" : "border-gray-200"}`}>
                    <h3 className="font-bold text-lg mb-3 flex items-center space-x-2">
                      <span className="text-xl">🏷️</span>
                      <span>Hashtags</span>
                    </h3>
                    <div className={`p-3 rounded-lg ${darkMode ? "bg-gray-700" : "bg-white"} shadow-md border ${darkMode ? "border-gray-600" : "border-gray-200"}`}>
                      <div className="flex justify-between items-center space-x-3">
                        <p className="text-sm flex-1 font-mono leading-relaxed">{generatedContent.hashtags.join(" ")}</p>
                        <button 
                          onClick={() => copyToClipboard(generatedContent.hashtags.join(" "))} 
                          className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all duration-300 hover:shadow-md transform hover:scale-105 ${darkMode ? "bg-purple-500 hover:bg-purple-600" : "bg-blue-500 hover:bg-blue-600"} text-white`}
                        >
                          📋 Copy
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {generatedContent.suggested_image_prompt && (
                  <div className={`p-4 rounded-xl ${darkMode ? "bg-gray-600" : "bg-gray-50"} bg-opacity-50 backdrop-blur-sm border ${darkMode ? "border-gray-500" : "border-gray-200"}`}>
                    <h3 className="font-bold text-lg mb-3 flex items-center space-x-2">
                      <span className="text-xl">🎨</span>
                      <span>Image Prompt</span>
                    </h3>
                    <div className={`p-3 rounded-lg ${darkMode ? "bg-gray-700" : "bg-white"} shadow-md border ${darkMode ? "border-gray-600" : "border-gray-200"}`}>
                      <div className="flex justify-between items-center space-x-3">
                        <p className="text-sm flex-1 leading-relaxed italic">{generatedContent.suggested_image_prompt}</p>
                        <button 
                          onClick={() => copyToClipboard(generatedContent.suggested_image_prompt)} 
                          className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all duration-300 hover:shadow-md transform hover:scale-105 ${darkMode ? "bg-purple-500 hover:bg-purple-600" : "bg-blue-500 hover:bg-blue-600"} text-white`}
                        >
                          📋 Copy
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4 mt-6">
        <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={handleLinkedInLogin}>Login with LinkedIn</button>

        <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700" onClick={handleLinkedInPost}>Post To LinkedIn</button>
        <p className="mt-2 text-sm text-gray-600">{status}</p>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}

export default App;