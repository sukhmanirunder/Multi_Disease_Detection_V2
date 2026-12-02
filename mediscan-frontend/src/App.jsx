import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Public Pages
import Landing from "./pages/Landing";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Protected Pages
import Dashboard from "./pages/Dashboard";
import Screen from "./pages/Screen"; // or ScreenV2 based on what you have
import History from "./pages/History";
import Profile from "./pages/Profile";
import IntakeForm from "./pages/IntakeForm"; // 👈 IMPORT IT HERE

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/"         element={<Landing />} />
        <Route path="/about"    element={<About />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/intake-form" element={<IntakeForm />} /> {/* 👈 ADD THIS ROUTE */}
          <Route path="/dashboard"   element={<Dashboard />} />
          <Route path="/screen"      element={<Screen />} />
          <Route path="/history"     element={<History />} />
          <Route path="/profile"     element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}