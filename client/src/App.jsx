import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import OwnerLogin from './pages/OwnerLogin';
import DonorDashboard from './pages/DonorDashboard';
import BloodbankDashboard from './pages/BloodbankDashboard';
import PatientDashboard from './pages/PatientDashboard';
import CaretakerDashboard from './pages/CaretakerDashboard';

// Temp routes for the explore pages
import BloodAvailability from './pages/BloodAvailability';
import Camps from './pages/Camps';
import AboutUs from './pages/AboutUs';
import BloodCenters from './pages/BloodCenters';
import OrganizeCamp from './pages/OrganizeCamp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/owner-login" element={<OwnerLogin />} />
        
        {/* Explore routes */}
        <Route path="/availability" element={<BloodAvailability />} />
        <Route path="/blood-centers" element={<BloodCenters />} />
        <Route path="/camps" element={<Camps />} />
        <Route path="/organize-camp" element={<OrganizeCamp />} />
        <Route path="/about" element={<AboutUs />} />

        {/* Dashboards */}
        <Route path="/donor/dashboard" element={<DonorDashboard />} />
        <Route path="/bloodbank/dashboard" element={<BloodbankDashboard />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
        <Route path="/caretaker/dashboard" element={<CaretakerDashboard />} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
