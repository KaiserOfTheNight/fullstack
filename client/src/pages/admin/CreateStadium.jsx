import React, { useState, useContext, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../../lib/axios';
import { AuthContext } from '../../context/AuthContext';
import { PlusCircle, ArrowLeft, Upload, X, ChevronDown, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const inp = (err) =>
  `w-full px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 border rounded-xl outline-none
   focus:bg-white focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all placeholder-slate-400
   ${err ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-400'}`;

const Field = ({ label, required, error, children, span }) => (
  <div className={span ? 'md:col-span-2' : ''}>
    <label className="block text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-2">
      {label}
      {required && <span className="text-orange-400 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-[11px] font-semibold text-red-500">{error}</p>}
  </div>
);

const MapClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const CreateStadium = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const defaultCenter = useMemo(() => ({ lat: 33.5731, lng: -7.5898 }), []);

  const [form, setForm] = useState({
    name: '',
    city: '',
    address: '',
    pricePerHour: '',
    ownerId: '',
    numTer: '',
    latitude: '',
    longitude: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!user || user.role !== 'Admin') {
      toast.error('Admin access required');
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    (async () => {
      setLoadingOwners(true);
      try {
        const { data } = await axiosInstance.get('/stadium/owners');
        setOwners(data);
      } catch {
        toast.error('Failed to load owners');
      } finally {
        setLoadingOwners(false);
      }
    })();
  }, []);

  const selectedPosition = useMemo(() => {
    const lat = Number.parseFloat(form.latitude);
    const lng = Number.parseFloat(form.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    return defaultCenter;
  }, [defaultCenter, form.latitude, form.longitude]);

  const handlePickLocation = (lat, lng) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const validateAndSetImage = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast.error('Only JPEG/PNG allowed');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSetImage(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setImageFile(null);
    setPreviewImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = ['name', 'city', 'pricePerHour', 'ownerId', 'numTer', 'latitude', 'longitude'];
    const missing = required.filter((f) => !form[f]);
    const lat = Number.parseFloat(form.latitude);
    const lng = Number.parseFloat(form.longitude);

    if (missing.length) {
      toast.error(`Missing: ${missing.join(', ')}`);
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      toast.error('Latitude/Longitude must be valid numbers');
      return;
    }
    if (!imageFile) {
      toast.error('Please upload a stadium image');
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      fd.append('image', imageFile);
      await axiosInstance.post('/stadium', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Stadium created');
      navigate('/stadiums');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create stadium');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid =
    form.name &&
    form.city &&
    form.pricePerHour &&
    form.ownerId &&
    form.numTer &&
    form.latitude &&
    form.longitude &&
    imageFile;
  const selectedOwner = owners.find((o) => o._id === form.ownerId);

  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .cs * { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      <div className="cs max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-blue-500 mb-1.5">Administration</p>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Stadium</h1>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <ArrowLeft size={15} /> Back
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.07)] overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-violet-400" />

            <form onSubmit={handleSubmit} className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <Field label="Stadium name" required>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="ex. Royal Stadium"
                    className={inp(false)}
                  />
                </Field>

                <Field label="City" required>
                  <input
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="ex. Casablanca"
                    className={inp(false)}
                  />
                </Field>

                <Field label="Address" span>
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Street, district, etc."
                    className={inp(false)}
                  />
                </Field>

                <Field label="Exact location (OpenStreetMap - Free)" required span>
                  <div className="space-y-3">
                    <div className="h-72 w-full overflow-hidden rounded-2xl border border-slate-200">
                      <MapContainer center={selectedPosition} zoom={12} className="h-full w-full">
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker
                          draggable
                          position={selectedPosition}
                          ref={markerRef}
                          eventHandlers={{
                            dragend: () => {
                              const marker = markerRef.current;
                              if (!marker) return;
                              const p = marker.getLatLng();
                              handlePickLocation(p.lat, p.lng);
                            },
                          }}
                        />
                        <MapClickHandler onPick={handlePickLocation} />
                      </MapContainer>
                    </div>
                    <p className="text-[11px] text-slate-500">Click on map or drag marker to set exact coordinates.</p>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <input
                        type="text"
                        name="latitude"
                        value={form.latitude}
                        onChange={handleChange}
                        placeholder="Latitude"
                        className={inp(false)}
                      />
                      <input
                        type="text"
                        name="longitude"
                        value={form.longitude}
                        onChange={handleChange}
                        placeholder="Longitude"
                        className={inp(false)}
                      />
                    </div>
                  </div>
                </Field>

                <Field label="Price / hour (DH)" required>
                  <div className="relative">
                    <input
                      type="number"
                      name="pricePerHour"
                      value={form.pricePerHour}
                      onChange={handleChange}
                      placeholder="500"
                      min="0"
                      className={`${inp(false)} pl-10`}
                    />
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-400">DH</span>
                  </div>
                </Field>

                <Field label="Number of terrains" required>
                  <input
                    type="number"
                    name="numTer"
                    value={form.numTer}
                    onChange={handleChange}
                    placeholder="1"
                    min="1"
                    className={inp(false)}
                  />
                </Field>

                <Field label="Owner" required span>
                  <div className="relative">
                    <select
                      name="ownerId"
                      value={form.ownerId}
                      onChange={handleChange}
                      disabled={loadingOwners}
                      className={`${inp(false)} appearance-none pr-9 cursor-pointer disabled:opacity-60`}
                    >
                      <option value="">{loadingOwners ? 'Loading...' : 'Select owner'}</option>
                      {owners.map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.fullName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                  {selectedOwner && (
                    <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-[11px] font-extrabold text-white">
                        {selectedOwner.fullName[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="mb-0.5 text-[13px] font-bold leading-none text-blue-800">{selectedOwner.fullName}</p>
                        <p className="text-[11px] text-blue-500">{selectedOwner.email}</p>
                      </div>
                    </div>
                  )}
                </Field>

                <Field label="Stadium image" required span>
                  {previewImage ? (
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200">
                      <img src={previewImage} alt="Preview" className="block h-56 w-full object-cover" />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl bg-white text-red-500 shadow-md transition-colors hover:bg-red-50"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ) : (
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all
                        ${
                          isDragging
                            ? 'border-blue-400 bg-blue-50'
                            : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                    >
                      <Upload size={28} className={`mb-3 transition-colors ${isDragging ? 'text-blue-500' : 'text-slate-300'}`} />
                      <p className="mb-1 text-sm font-semibold text-slate-500">
                        <span className="text-blue-600">Click</span> or drag and drop
                      </p>
                      <p className="text-[11px] text-slate-400">PNG, JPG, JPEG - max 5MB</p>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={(e) => validateAndSetImage(e.target.files[0])}
                      />
                    </label>
                  )}
                </Field>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  disabled={isSubmitting}
                  className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid}
                  className={`inline-flex items-center gap-2 rounded-2xl px-7 py-3 text-sm font-bold text-white transition-all duration-200
                    ${
                      isValid && !isSubmitting
                        ? 'bg-blue-600 shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:-translate-y-0.5 hover:bg-blue-700'
                        : 'cursor-not-allowed bg-slate-300'
                    }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Creating...
                    </>
                  ) : (
                    <>
                      <PlusCircle size={15} /> Create stadium
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateStadium;
