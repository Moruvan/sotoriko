import { HashRouter, Routes, Route } from 'react-router-dom';
import Profile from './components/profile/Profile';
import Dashboard from './components/dashboard/Dashboard';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </HashRouter>
  );
}

export default App;