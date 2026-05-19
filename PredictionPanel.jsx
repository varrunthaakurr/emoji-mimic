import React from 'react';
import { motion } from 'framer-motion';

const PredictionPanel = ({ prediction, loading }) => {
  return (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <h2 className="text-xl font-semibold mb-4">Emotion Prediction</h2>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-cyan"></div>
        </div>
      ) : prediction ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <motion.div
            className="text-8xl mb-4"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5 }}
          >
            {prediction.emoji}
          </motion.div>

          <h3 className="text-2xl font-bold mb-2">{prediction.emotion}</h3>

          <div className="mb-4">
            <div className="text-sm text-gray-400 mb-1">Confidence</div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-neon-purple to-neon-cyan h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${prediction.confidence * 100}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <div className="text-right text-sm mt-1">
              {(prediction.confidence * 100).toFixed(1)}%
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="text-center text-gray-400 h-32 flex items-center justify-center">
          Start the camera to see emotion predictions
        </div>
      )}
    </motion.div>
  );
};

export default PredictionPanel;