import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const Gallery = () => {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Bridal');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      const res = await axios.get(`${API_URL}/gallery`);
      setItems(res.data);
    } catch (err) {
      console.error('Error loading gallery:', err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select an image');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);

      const cloudRes = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        formData
      );

      await axios.post(`${API_URL}/gallery`, {
        title,
        category,
        imageUrl: cloudRes.data.secure_url,
      });

      setTitle('');
      setFile(null);
      fetchGallery();
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Image upload failed. Check Cloudinary env values.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold text-rose-900 mb-6">Boutique Design Gallery</h1>

      {/* Upload Design Form */}
      <form onSubmit={handleUpload} className="bg-white p-5 rounded-xl shadow mb-10 grid md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Design Title</label>
          <input
            type="text"
            placeholder="e.g. Golden Maggam Blouse"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="Bridal">Bridal</option>
            <option value="Maggam Work">Maggam Work</option>
            <option value="Lehenga">Lehenga</option>
            <option value="Casual">Casual</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Select Image</label>
          <input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full border p-1.5 rounded bg-gray-50"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="bg-rose-800 text-white py-2.5 px-4 rounded font-semibold hover:bg-rose-900 disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Add to Gallery'}
        </button>
      </form>

      {/* Gallery Grid */}
      {items.length === 0 ? (
        <p className="text-gray-500">No designs added yet. Upload your first design above.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-xl shadow overflow-hidden border border-rose-100">
              <img src={item.imageUrl} alt={item.title} className="w-full h-64 object-cover" />
              <div className="p-4">
                <span className="text-xs uppercase tracking-wider text-rose-700 font-semibold">
                  {item.category}
                </span>
                <h3 className="text-lg font-semibold text-gray-800 mt-1">{item.title}</h3>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Gallery;