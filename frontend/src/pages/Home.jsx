import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-rose-900 to-rose-700 text-white py-20 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-6">
          <p className="uppercase tracking-widest text-rose-200 text-sm">
            Custom Stitching • Bridal • Maggam Work
          </p>
          <h1 className="text-4xl md:text-6xl font-bold">
            Fashion and Fashion
          </h1>
          <p className="max-w-2xl mx-auto text-rose-100 text-lg">
            Elegance in every stitch. Designer blouses, lehengas, and custom boutique outfits tailored to perfection.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              to="/gallery"
              className="bg-white text-rose-900 px-6 py-3 rounded-md font-semibold hover:bg-rose-50 transition"
            >
              Explore Gallery
            </Link>
            <Link
              to="/contact"
              className="border border-white text-white px-6 py-3 rounded-md font-semibold hover:bg-white/10 transition"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="max-w-6xl mx-auto py-16 px-4 grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-rose-900">About Fashion and Fashion</h2>
          <p className="text-gray-600 leading-relaxed">
            At <strong>Fashion and Fashion</strong>, every outfit is crafted with care, precision fitting, and rich fabric choices. Whether it is bridal wear, festive lehengas, or everyday designer blouses, we bring your style ideas to life.
          </p>
          <p className="text-gray-600 leading-relaxed">
            On-time delivery, neat finishing, and personalized consultations make us your trusted neighborhood boutique.
          </p>
        </div>
        <div className="bg-white p-8 rounded-xl shadow border border-rose-100 space-y-3">
          <h3 className="text-xl font-semibold text-rose-800">What We Specialize In</h3>
          <ul className="space-y-2 text-gray-700">
            <li>• Bridal & Party Wear Blouses</li>
            <li>• Maggam & Hand Embroidery Work</li>
            <li>• Custom Lehengas, Gowns & Kurtis</li>
            <li>• Perfect Measurements & Timely Delivery</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Home;