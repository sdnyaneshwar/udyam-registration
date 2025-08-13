import React from 'react';
import AdharVerificationCard from './components/AdharVerificationCard';
import Navbar from './components/Navbar';
import PANVerificationCard from './components/PANVerificationCard';
import Home from './pages/Home';

const App: React.FC = () => {
  return (
    <div className="App">
      <Navbar/>
      <Home />
      
    </div>
  );
}

export default App;
