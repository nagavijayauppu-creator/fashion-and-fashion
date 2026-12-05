import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';
import WhatsAppButton from './components/WhatsAppButton';


function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-rose-50/30 text-gray-800">
        {/* Navigation Bar */}
        <nav className="bg-white shadow-sm sticky top-0 z-40 border-b border-rose-100">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="text-2xl font-bold tracking-wide text-rose-800">
              Fashion and Fashion
            </Link>

            <div className="flex items-center gap-6 text-sm font-medium">
              <Link to="/" className="hover:text-rose-700 transition">Home</Link>
              <Link to="/gallery" className="hover:text-rose-700 transition">Gallery</Link>
              <Link to="/contact" className="hover:text-rose-700 transition">Contact</Link>
              <Link
                to="/dashboard"
                className="bg-rose-800 text-white px-4 py-2 rounded-md hover:bg-rose-900 transition"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Page Content */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>

        {/* Floating WhatsApp Button on All Pages */}
        <WhatsAppButton />
      </div>
    </Router>
  );
}

export default App;