import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Webcam from 'react-webcam';
import axios from 'axios';
import { Camera, CameraOff, Moon, Sun, Download, History } from 'lucide-react';
import PredictionPanel from './PredictionPanel';
import HistorySidebar from './HistorySidebar';

const MainApp = () => {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(true);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const webcamRef = useRef(null);
  const intervalRef = useRef(null);

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: 'user',
  };

  const captureAndPredict = async () => {
    if (!webcamRef.current) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    setLoading(true);
    setError(null);

    try {
      // Convert base64 to blob
      const response = await fetch(imageSrc);
      const blob = await response.blob();

      // Create form data
      const formData = new FormData();
      formData.append('image', blob, 'capture.jpg');

      // Send to backend
      const result = await axios.post('/api/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const newPrediction = result.data;
      setPrediction(newPrediction);

      // Add to history
      setHistory(prev => [newPrediction, ...prev.slice(0, 9)]); // Keep last 10

    } catch (err) {
      setError('Failed to detect emotion. Please try again.');
      console.error('Prediction error:', err);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = () => {
    setIsCameraOn(true);
    // Start capturing every second
    intervalRef.current = setInterval(captureAndPredict, 1000);
  };

  const stopCamera = () => {
    setIsCameraOn(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setPrediction(null);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const captureScreenshot = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      const link = document.createElement('a');
      link.href = imageSrc;
      link.download = 'emoji-mimic-screenshot.png';
      link.click();
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-dark-bg' : 'bg-gray-100 text-gray-900'}`}>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <motion.h1
            className="text-3xl font-bold bg-gradient-to-r from-neon-purple to-neon-cyan bg-clip-text text-transparent"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Emoji Mimic AI
          </motion.h1>

          <div className="flex gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg glass-card hover:bg-white/20 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 rounded-lg glass-card hover:bg-white/20 transition-colors"
            >
              <History size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Camera Section */}
          <div className="lg:col-span-2">
            <motion.div
              className="glass-card p-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Live Camera Feed</h2>
                <div className="flex gap-2">
                  {!isCameraOn ? (
                    <button
                      onClick={startCamera}
                      className="neon-button flex items-center gap-2"
                    >
                      <Camera size={16} />
                      Start Camera
                    </button>
                  ) : (
                    <button
                      onClick={stopCamera}
                      className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2"
                    >
                      <CameraOff size={16} />
                      Stop Camera
                    </button>
                  )}

                  {isCameraOn && (
                    <button
                      onClick={captureScreenshot}
                      className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2"
                    >
                      <Download size={16} />
                      Screenshot
                    </button>
                  )}
                </div>
              </div>

              <div className="relative">
                {isCameraOn ? (
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={videoConstraints}
                    className="w-full rounded-lg"
                  />
                ) : (
                  <div className="w-full h-96 bg-gray-800 rounded-lg flex items-center justify-center">
                    <Camera size={48} className="text-gray-400" />
                  </div>
                )}

                {loading && (
                  <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-cyan"></div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-300">
                  {error}
                </div>
              )}
            </motion.div>
          </div>

          {/* Prediction Panel */}
          <div>
            <PredictionPanel prediction={prediction} loading={loading} />
          </div>
        </div>

        {/* History Sidebar */}
        {showHistory && (
          <HistorySidebar
            history={history}
            onClose={() => setShowHistory(false)}
          />
        )}
      </div>
    </div>
  );
};

export default MainApp;