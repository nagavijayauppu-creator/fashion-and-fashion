import React, { useState } from 'react';

const Contact = () => {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', phone: '', message: '' });
  };

  return (
    <div className="max-w-4xl mx-auto py-14 px-4">
      <h1 className="text-3xl font-bold text-rose-900 mb-2">Contact Fashion and Fashion</h1>
      <p className="text-gray-600 mb-8">
        Send an inquiry or chat directly with us on WhatsApp for custom stitching and bridal orders.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow space-y-4">
          <input
            type="text"
            placeholder="Your Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp Number"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
          <textarea
            rows="4"
            placeholder="Tell us about your dress, design, or delivery date..."
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full border p-2.5 rounded"
          />
          <button
            type="submit"
            className="w-full bg-rose-800 text-white py-2.5 rounded font-semibold hover:bg-rose-900"
          >
            Send Inquiry
          </button>
          {submitted && (
            <p className="text-green-700 text-sm font-medium">
              Thank you! We received your inquiry and will contact you soon.
            </p>
          )}
        </form>

        <div className="bg-white p-6 rounded-xl shadow space-y-4">
          <h2 className="text-xl font-semibold text-rose-800">Boutique Details</h2>
          <p className="text-gray-700"><strong>Boutique:</strong> Fashion and Fashion</p>
          <p className="text-gray-700"><strong>Timings:</strong> Mon – Sat, 10:00 AM – 8:30 PM</p>
          <p className="text-gray-600 text-sm">
            For instant replies on stitching slots, measurements, or price estimates, use the WhatsApp button at the bottom-right corner.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;