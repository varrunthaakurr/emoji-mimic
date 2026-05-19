import React, { useState } from 'react';
import { motion } from 'framer-motion';
import LandingPage from './components/LandingPage';
import MainApp from './components/MainApp';

function App() {
  const [started, setStarted] = useState(false);

  return (
    <div className="min-h-screen bg-dark-bg">
      {!started ? (
        <LandingPage onStart={() => setStarted(true)} />
      ) : (
        <MainApp />
      )}
    </div>
  );
}

export default App;