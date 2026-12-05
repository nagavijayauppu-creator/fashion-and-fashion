import React from 'react';

const WhatsAppButton = () => {
  const phoneNumber = "917032954816"; // Mee boutique WhatsApp number (91 + number)
  const message = encodeURIComponent("Hello Fashion and Fashion! I would like to inquire about boutique designs.");

  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-full shadow-lg flex items-center gap-2 z-50 transition-transform hover:scale-105"
    >
      <span className="font-semibold">WhatsApp Us</span>
    </a>
  );
};

export default WhatsAppButton;