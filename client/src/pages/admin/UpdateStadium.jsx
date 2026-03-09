import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { axiosInstance } from '../../lib/axios';
import { MapPin, X, Save, Loader2, ChevronDown, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import LoaderKora from '../../components/loader';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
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

const CITIES = ['El Jadida', 'Casablanca', 'Agadir', 'Fes', 'Marrakech', 'Rabat', 'Tangier'];

const inp = (err) =>
  `w-full px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 border rounded-xl outline-none
   focus:bg-white focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] transition-all placeholder-slate-400
   ${err ? 'border-red-300 focus:border-red-400' : 'border-slate-200 focus:border-blue-400'}`;

const Field = ({ label, required, children, span }) => (
  <div className={span ? 'md:col-span-2' : ''}>
    <label className="block text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-2">
      {label}
      {required && <span className="text-orange-400 ml-0.5">*</span>}
    </label>
    {children}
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

const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(position, map.getZoom());
  }, [map, position]);
  return null;
};

const UpdateStadium = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const defaultCenter = useMemo(() => ({ lat: 33.5731, lng: -7.5898 }), []);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const markerRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    city: '',
    address: '',
    pricePerHour: '',
    capacity: '',
    description: '',
    latitude: '',
    longitude: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axiosInstance.get(`/stadium/${id}`);
        setForm({
          name: data.name || '',
          city: data.city || '',
          address: data.address || '',
          pricePerHour: data.pricePerHour || '',
          capacity: data.capacity || '',
          description: data.description || '',
          latitude: data.latitude ? String(data.latitude) : '',
          longitude: data.longitude ? String(data.longitude) : '',
        });
        if (data.image) setImagePreview(data.image);
      } catch {
        toast.error('Failed to load stadium');
        navigate('/stadiums');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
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
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const lat = Number.parseFloat(form.latitude);
    const lng = Number.parseFloat(form.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      toast.error('Please set valid latitude and longitude');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v !== '' && v !== null && fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      await axiosInstance.put(`/stadium/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Stadium updated!');
      setTimeout(() => navigate('/stadiums'), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const isValid =
    form.name && form.city && form.pricePerHour && form.latitude && form.longitude;

  if (loading) return <LoaderKora />;

  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .us * { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      <div className="us max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-blue-500 mb-1.5">Administration</p>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Modifier le stade</h1>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <ArrowLeft size={15} /> Retour
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.07)] overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-violet-400" />

            <form onSubmit={handleSubmit} className="p-8">
              <div className="mb-6">
                <label className="block text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-3">Image du stade</label>
                <div className="flex items-center gap-5">
                  <div className="w-32 h-24 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Stadium" className="w-full h-full object-cover block" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <MapPin size={28} />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors">
                      {imageFile ? (
                        <>
                          <X size={14} /> Changer l'image
                        </>
                      ) : (
                        <>Choisir une image</>
                      )}
                      <input type="file" accept="image/jpeg,image/jpg,image/png" onChange={handleImageChange} className="hidden" />
                    </label>
                    <p className="text-[11px] text-slate-400 mt-2">PNG, JPG, JPEG - max 5 Mo</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 h-px bg-slate-100" />
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">Informations</p>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <Field label="Nom du stade" required>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="ex. Royal Stadium" className={inp(false)} />
                </Field>

                <Field label="Ville" required>
                  <div className="relative">
                    <select name="city" value={form.city} onChange={handleChange} className={`${inp(false)} appearance-none pr-9 cursor-pointer`}>
                      <option value="">Selectionner une ville</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </Field>

                <Field label="Adresse" span>
                  <div className="relative">
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Rue, quartier, etc."
                      className={`${inp(false)} pl-10`}
                    />
                    <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </Field>

                <Field label="Localisation exacte (OpenStreetMap)" required span>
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
                        <RecenterMap position={selectedPosition} />
                      </MapContainer>
                    </div>
                    <p className="text-[11px] text-slate-500">Cliquez sur la carte ou glissez le marqueur.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

                <Field label="Prix / heure (DH)" required>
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

                <Field label="Capacite">
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="Nombre de joueurs"
                    min="0"
                    className={inp(false)}
                  />
                </Field>
              </div>

              <div className="mb-8">
                <label className="block text-[11px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-2">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Type de surface, equipements, etc."
                  className={`${inp(false)} resize-none`}
                />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  disabled={submitting}
                  className="px-6 py-3 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isValid}
                  className={`inline-flex items-center gap-2 px-7 py-3 text-sm font-bold text-white rounded-2xl transition-all duration-200
                    ${
                      isValid && !submitting
                        ? 'bg-blue-600 hover:bg-blue-700 shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:-translate-y-0.5'
                        : 'bg-slate-300 cursor-not-allowed'
                    }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" /> Mise a jour...
                    </>
                  ) : (
                    <>
                      <Save size={15} /> Enregistrer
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

export default UpdateStadium;
