import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import {
  Store,
  Plus,
  Edit2,
  Clock,
  MapPin,
  Phone,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';

export default function MyRestaurants() {
  const fileInputRef = useRef(null);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRest, setEditingRest] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Karachi');
  const [phone, setPhone] = useState('');
  const [openingTime, setOpeningTime] = useState('11:00');
  const [closingTime, setClosingTime] = useState('23:00');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchMyRestaurants = async () => {
    try {
      const res = await api.get('/restaurants/owner/my');
      if (res.data.success) {
        setRestaurants(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch restaurants', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRestaurants();
  }, []);

  const openCreateModal = () => {
    setEditingRest(null);
    setName('');
    setDescription('');
    setCuisine('');
    setAddress('');
    setCity('Karachi');
    setPhone('');
    setOpeningTime('11:00');
    setClosingTime('23:00');
    setImageFile(null);
    setImagePreview('');
    setImageUrlInput('');
    setUploadMode('file');
    setIsDragging(false);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsModalOpen(true);
  };

  const openEditModal = (rest) => {
    setEditingRest(rest);
    setName(rest.name);
    setDescription(rest.description);
    setCuisine(rest.cuisine.join(', '));
    setAddress(rest.address);
    setCity(rest.city);
    setPhone(rest.phone);
    setOpeningTime(rest.openingTime);
    setClosingTime(rest.closingTime);
    setImageFile(null);
    setImagePreview(rest.imageUrl);
    setImageUrlInput(rest.imageUrl || '');
    setUploadMode('file');
    setIsDragging(false);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setError('');
      } else {
        setError('Please select or drop a valid image file (PNG, JPG, WEBP).');
      }
    }
  };

  const handleRemoveImage = (e) => {
    e?.stopPropagation();
    setImageFile(null);
    setImagePreview('');
    setImageUrlInput('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('cuisine', cuisine);
      formData.append('address', address);
      formData.append('city', city);
      formData.append('phone', phone);
      formData.append('openingTime', openingTime);
      formData.append('closingTime', closingTime);

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrlInput) {
        formData.append('imageUrl', imageUrlInput);
      }

      if (editingRest) {
        await api.put(`/restaurants/${editingRest._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/restaurants', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setIsModalOpen(false);
      fetchMyRestaurants();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save restaurant');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-eggplant-600 bg-beige-200/70 px-3 py-1 rounded-full border border-beige-300/60">
            Venue Management
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-eggplant-950 tracking-tight mt-2">
            My Restaurant Listings
          </h1>
          <p className="text-sm text-eggplant-700/80 mt-1">
            Curate your dining venues, showcase fine cuisine photography, and manage service hours
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white font-semibold text-xs tracking-wide shadow-sm shadow-eggplant-800/20 flex items-center space-x-2 transition-all self-start sm:self-auto hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Restaurant</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-64 bg-white/80 rounded-2xl border border-beige-200/80 animate-pulse" />
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="bg-white/95 rounded-2xl border border-beige-200/80 p-12 text-center space-y-4 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.06)]">
          <div className="w-14 h-14 rounded-full bg-beige-100 text-eggplant-800 border border-beige-200 flex items-center justify-center mx-auto">
            <Store className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-serif font-bold text-eggplant-950">No Restaurants Registered</h3>
          <p className="text-sm text-eggplant-700/70 max-w-sm mx-auto">
            Get started by adding your first restaurant venue with photos and dining details.
          </p>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-eggplant-800 text-white text-xs font-semibold rounded-xl hover:bg-eggplant-900 shadow-sm transition-all"
          >
            Add Restaurant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {restaurants.map((rest) => (
            <div
              key={rest._id}
              className="bg-white/95 rounded-2xl border border-beige-200/80 shadow-[0_4px_20px_-4px_rgba(97,64,81,0.05)] overflow-hidden flex flex-col justify-between hover:border-eggplant-300 hover:shadow-[0_8px_30px_-6px_rgba(97,64,81,0.08)] transition-all"
            >
              <div>
                <div className="relative h-48 bg-beige-100">
                  <img
                    src={rest.imageUrl}
                    alt={rest.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-eggplant-950 shadow-sm border border-beige-200/60">
                    {rest.city}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-serif font-bold text-eggplant-950">{rest.name}</h3>
                    <button
                      onClick={() => openEditModal(rest)}
                      className="p-2 rounded-xl border border-beige-300 text-eggplant-700 hover:text-eggplant-950 hover:bg-beige-100/60 transition-colors"
                      title="Edit Restaurant"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {rest.cuisine.map((c, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-semibold text-eggplant-900 bg-beige-100/90 border border-beige-200/80 px-2.5 py-0.5 rounded-md"
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-eggplant-700/70 line-clamp-2">{rest.description}</p>

                  <div className="pt-2 border-t border-beige-200/60 grid grid-cols-2 gap-2 text-xs text-eggplant-600/70">
                    <div className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                      <span>{rest.openingTime} - {rest.closingTime}</span>
                    </div>
                    {rest.phone && (
                      <div className="flex items-center truncate">
                        <Phone className="w-3.5 h-3.5 mr-1 text-eggplant-400" />
                        <span className="truncate">{rest.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add or Edit Restaurant */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-eggplant-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-xl w-full rounded-2xl shadow-2xl border border-beige-200/80 p-6 space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-beige-200/60 pb-3">
              <h3 className="font-serif font-bold text-eggplant-950 text-xl">
                {editingRest ? 'Edit Restaurant Information' : 'Add New Restaurant'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-eggplant-400 hover:text-eggplant-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                  Restaurant Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bella Italia Trattoria"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                  Cuisines (Comma Separated) *
                </label>
                <input
                  type="text"
                  required
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  placeholder="e.g. Italian, Pasta, Woodfired Pizza"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Karachi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 21 35870001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                  Full Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Plot 14-C, Zamzama Commercial Lane, Phase 5, DHA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    Opening Time
                  </label>
                  <input
                    type="time"
                    value={openingTime}
                    onChange={(e) => setOpeningTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                    Closing Time
                  </label>
                  <input
                    type="time"
                    value={closingTime}
                    onChange={(e) => setClosingTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your ambiance, signature dishes, or dining experience..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                />
              </div>

              {/* Restaurant Photo Upload or URL */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-eggplant-800 uppercase tracking-wider">
                    Restaurant Photo
                  </label>
                  <div className="flex items-center space-x-1.5 bg-beige-200/60 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setUploadMode('file')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                        uploadMode === 'file'
                          ? 'bg-white text-eggplant-950 shadow-xs'
                          : 'text-eggplant-700 hover:text-eggplant-950'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('url')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                        uploadMode === 'url'
                          ? 'bg-white text-eggplant-950 shadow-xs'
                          : 'text-eggplant-700 hover:text-eggplant-950'
                      }`}
                    >
                      Image URL
                    </button>
                  </div>
                </div>

                {uploadMode === 'file' ? (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="restaurant-photo-file-input"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {imagePreview && !isDragging ? (
                      <div className="rounded-2xl border-2 border-beige-300 bg-beige-50/50 p-3.5 flex flex-col sm:flex-row items-center gap-4">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-24 h-24 object-cover rounded-xl border border-beige-200 shadow-sm shrink-0"
                        />
                        <div className="flex-1 text-center sm:text-left space-y-1 w-full">
                          <p className="text-xs font-bold text-eggplant-950 truncate max-w-xs mx-auto sm:mx-0">
                            {imageFile ? imageFile.name : 'Selected Restaurant Photo'}
                          </p>
                          <p className="text-[11px] text-eggplant-600">
                            {imageFile
                              ? `${(imageFile.size / 1024 / 1024).toFixed(2)} MB • Ready to upload`
                              : 'Active photo'}
                          </p>
                          <div className="flex items-center justify-center sm:justify-start space-x-2 pt-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3.5 py-1.5 bg-white hover:bg-beige-50 border border-beige-300 text-eggplant-900 rounded-lg text-xs font-semibold shadow-xs transition-colors"
                            >
                              Change Photo
                            </button>
                            <button
                              type="button"
                              onClick={handleRemoveImage}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className={`cursor-pointer flex flex-col items-center justify-center px-6 py-8 border-2 border-dashed rounded-2xl transition-all select-none ${
                          isDragging
                            ? 'border-eggplant-800 bg-eggplant-100/50 ring-4 ring-eggplant-800/10 scale-[1.01]'
                            : 'border-beige-300 hover:border-eggplant-700 bg-beige-50/40 hover:bg-beige-50/80'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-beige-100 text-eggplant-700 border border-beige-200 flex items-center justify-center mb-3">
                          <Upload className="w-6 h-6 text-eggplant-700" />
                        </div>
                        <p className="text-sm font-bold text-eggplant-900 text-center">
                          Click anywhere in this box to choose a photo
                        </p>
                        <p className="text-xs text-eggplant-600/80 mt-1 text-center">
                          or drag and drop your image file directly here
                        </p>
                        <p className="text-[10px] text-eggplant-400 mt-2">
                          PNG, JPG, JPEG, WEBP up to 5MB
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => {
                        setImageUrlInput(e.target.value);
                        setImagePreview(e.target.value);
                        setImageFile(null);
                      }}
                      placeholder="https://images.unsplash.com/photo-... or any image URL"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-beige-300 text-sm focus:outline-none focus:ring-2 focus:ring-eggplant-700 focus:border-eggplant-700 bg-beige-50/40 text-eggplant-950 placeholder-eggplant-300"
                    />
                    {imagePreview && (
                      <div className="relative rounded-xl overflow-hidden border border-beige-200 h-36 bg-beige-100">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={() => setError('Unable to load preview from this URL. Please check the link.')}
                        />
                      </div>
                    )}
                    <p className="text-[11px] text-eggplant-500">
                      Paste a direct web image link from Unsplash, Pexels, or your restaurant's website.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-beige-200/60 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-beige-300 text-eggplant-700 hover:bg-beige-100/60 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-eggplant-800 hover:bg-eggplant-900 text-white text-xs font-bold shadow-sm shadow-eggplant-800/20 disabled:opacity-50 tracking-wide"
                >
                  {submitting ? 'Saving...' : editingRest ? 'Update Restaurant' : 'Create Restaurant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
