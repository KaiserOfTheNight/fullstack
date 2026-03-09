import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';
import Modal from '../components/Modal';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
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

const BACKGROUND_IMAGE_URL = '../assets/login.png';

const Stadiums = () => {
  const [stadiums, setStadiums] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ name: '', city: '', minPrice: '', maxPrice: '' });
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [selectedStadium, setSelectedStadium] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStadiums();
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const { data } = await axiosInstance.get('/stadium/cities');
      setAvailableCities(Array.isArray(data) ? data : []);
    } catch {
      setAvailableCities([]);
    }
  };

  const fetchStadiums = async (searchFilters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { name, city, minPrice, maxPrice } = searchFilters;

      const params = new URLSearchParams();
      if (name) params.append('name', name);
      if (city) params.append('city', city);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const response = await axiosInstance.get(`/stadium?${params.toString()}`);

      if (response.data && Array.isArray(response.data)) {
        setStadiums(response.data);
      } else {
        throw new Error('Invalid data format received from server');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch stadiums');
      setStadiums([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchStadiums(filters);
  };

  const handleResetFilters = () => {
    setFilters({ name: '', city: '', minPrice: '', maxPrice: '' });
    fetchStadiums();
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src =
      'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"%3E%3Crect fill="%23f8fafc" width="300" height="200"/%3E%3Ctext fill="%23cbd5e1" font-family="sans-serif" font-size="20" dy=".35em" text-anchor="middle" x="150" y="100"%3EStadium Image%3C/text%3E%3C/svg%3E';
  };

  const openMapModal = (stadium) => {
    setSelectedStadium(stadium);
    setMapModalOpen(true);
  };

  const closeMapModal = () => {
    setMapModalOpen(false);
    setSelectedStadium(null);
  };

  const lat = selectedStadium?.latitude ? Number(selectedStadium.latitude) : null;
  const lng = selectedStadium?.longitude ? Number(selectedStadium.longitude) : null;
  const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50">
      <div className="relative h-64 w-full overflow-hidden md:h-96">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${BACKGROUND_IMAGE_URL})` }}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-green-900/70 via-green-800/40 to-transparent"></div>
        <div className="relative z-10 flex h-full flex-col items-center justify-end px-4 pb-12 text-center">
          <h1 className="mb-4 text-3xl font-bold text-white drop-shadow-lg md:text-5xl">Trouvez Votre Stade Parfait</h1>
        </div>
      </div>

      <div className="relative z-20 mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-xl border border-green-100 bg-white bg-opacity-90 p-6 shadow-xl backdrop-blur-sm">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end">
              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium text-green-800">Nom du stade</label>
                <input
                  type="text"
                  name="name"
                  value={filters.name}
                  onChange={handleFilterChange}
                  placeholder="Ex: Royal, Arena..."
                  className="w-full rounded-lg border border-green-200 bg-white py-3 px-4 focus:outline-none"
                />
              </div>

              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium text-green-800">Ville</label>
                <div className="relative">
                  <select
                    name="city"
                    value={filters.city}
                    onChange={handleFilterChange}
                    className="w-full appearance-none rounded-lg border border-green-200 bg-white py-3 pl-4 pr-10 focus:outline-none"
                  >
                    <option value="">Toutes les villes</option>
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <label className="mb-2 block text-sm font-medium text-green-800">Prix min/max (DH)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    min="0"
                    placeholder="Min"
                    className="w-full rounded-lg border border-green-200 bg-white py-3 px-4 focus:outline-none"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    min="0"
                    placeholder="Max"
                    className="w-full rounded-lg border border-green-200 bg-white py-3 px-4 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 lg:flex-shrink-0">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-2 rounded-lg bg-green-100 px-5 py-3 text-green-800 transition-all duration-200 hover:bg-green-200"
                >
                  Reinitialiser
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-green-500 px-6 py-3 text-white shadow-md transition-all duration-200 hover:from-green-700 hover:to-green-600 hover:shadow-lg"
                >
                  Rechercher
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-8 rounded-lg border-l-4 border-red-500 bg-red-50 p-4 shadow-sm">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-yellow-500"></div>
          </div>
        ) : stadiums.length === 0 ? (
          <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
            <h3 className="mb-2 text-lg font-medium text-gray-900">Aucun stade trouve</h3>
            <p className="mb-4 text-gray-500">Essayez d'ajuster vos criteres de recherche</p>
            <button
              onClick={handleResetFilters}
              className="rounded-lg bg-green-100 px-4 py-2 text-sm text-green-800 transition-colors hover:bg-green-200"
            >
              Reinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stadiums.map((stadium) => (
              <div
                key={stadium._id}
                className="group overflow-hidden rounded-xl border border-green-50 bg-white shadow-md transition-shadow duration-300 hover:shadow-lg"
              >
                <div className="relative h-48 overflow-hidden">
                  {stadium.image ? (
                    <img
                      src={stadium.image}
                      alt={stadium.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={handleImageError}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-green-50 to-yellow-50"></div>
                  )}

                  <div className="absolute right-3 top-3">
                    <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 shadow-sm">
                      <span className="mr-2 h-2 w-2 rounded-full bg-green-500"></span>
                      Disponible
                    </span>
                  </div>

                  <div className="absolute left-3 top-3">
                    <span className="inline-flex items-center rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-white shadow-sm">
                      {stadium.pricePerHour ? `${stadium.pricePerHour} DH / h` : 'Prix non defini'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4">
                    <h3 className="mb-1 line-clamp-1 text-lg font-bold text-gray-900">{stadium.name}</h3>
                    <div className="flex items-center text-sm text-green-600">
                      <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{stadium.city}</span>
                    </div>
                  </div>

                  <p className="mb-5 line-clamp-2 text-sm text-gray-600">{stadium.address || 'Adresse non specifiee'}</p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openMapModal(stadium)}
                      className="rounded-lg border border-green-200 bg-white px-3 py-3 text-green-700 shadow-sm transition-all duration-200 hover:bg-green-50"
                      title="Voir emplacement exact"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>

                    <button
                      onClick={() => navigate(`/reserve/${stadium._id}`)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 px-4 py-3 font-medium text-white shadow-sm transition-all duration-200 hover:from-green-600 hover:to-green-700 hover:shadow-md"
                    >
                      Reserver
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={mapModalOpen} onClose={closeMapModal}>
        <div className="p-5">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{selectedStadium?.name || 'Stadium'}</h3>
              <p className="text-sm text-gray-500">{selectedStadium?.address || selectedStadium?.city || ''}</p>
            </div>
            <button onClick={closeMapModal} className="text-gray-400 hover:text-gray-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {hasValidCoords ? (
            <div className="h-72 w-full overflow-hidden rounded-xl border border-gray-200">
              <MapContainer center={{ lat, lng }} zoom={15} className="h-full w-full">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={{ lat, lng }} />
              </MapContainer>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
              Exact location is not available for this stadium yet.
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Stadiums;
