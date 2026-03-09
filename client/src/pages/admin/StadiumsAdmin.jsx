import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { axiosInstance } from '../../lib/axios';
import { Edit, Trash2, MapPin, Search, Filter, X, PlusCircle, Home, Star, Clock, Users as UsersIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LoaderKora from '../../components/loader';
import { toast } from 'react-hot-toast';

const StadiumsAdmin = () => {
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedStadium, setSelectedStadium] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOption, setSortOption] = useState('name');

  const availableCities = ['El Jadida', 'Casablanca', 'Agadir', 'Fes', 'Marrakech', 'Rabat', 'Tangier'];

  useEffect(() => {
    fetchStadiums();
  }, []);

  const fetchStadiums = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/stadium', {
        params: {
          city: cityFilter,
          minPrice,
          maxPrice
        }
      });
      setStadiums(response.data);
    } catch (error) {
      toast.error('Failed to load stadiums');
      console.error('Error fetching stadiums:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/stadium/${selectedStadium._id}`);
      toast.success('Stadium deleted successfully');
      fetchStadiums();
      setDeleteModalOpen(false);
    } catch (error) {
      toast.error('Failed to delete stadium');
      console.error('Error deleting stadium:', error);
    }
  };

  const filteredStadiums = stadiums.filter(stadium => {
    const matchesSearch = stadium.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         stadium.address?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }).sort((a, b) => {
    switch (sortOption) {
      case 'priceAsc':
        return a.pricePerHour - b.pricePerHour;
      case 'priceDesc':
        return b.pricePerHour - a.pricePerHour;
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const resetFilters = () => {
    setCityFilter('');
    setMinPrice('');
    setMaxPrice('');
    setSearchTerm('');
    setSortOption('name');
    fetchStadiums();
  };

  if (loading) return <LoaderKora />;

  return (
    <div className="p-4 md:p-6">
      {/* Header and Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Manage Stadiums</h1>
          <p className="text-gray-500 mt-1">View and manage all stadium listings</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Link
            to="/create-stadium"
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
          >
            <PlusCircle className="h-5 w-5" />
            <span className="whitespace-nowrap">Add Stadium</span>
          </Link>
          
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-all shadow-sm hover:shadow-md ${
              filterOpen 
                ? 'border-blue-500 bg-blue-50 text-blue-600' 
                : 'border-gray-300 hover:bg-gray-50 text-gray-700'
            }`}
          >
            <Filter className="h-5 w-5" />
            <span className="whitespace-nowrap">Filters</span>
          </button>
        </div>
      </div>

      {/* Search and Sort Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className={`relative flex-1 transition-all ${
          searchFocused ? 'ring-2 ring-blue-500' : ''
        } rounded-lg bg-white shadow-sm`}>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className={`h-5 w-5 transition-colors ${
              searchFocused ? 'text-blue-500' : 'text-gray-400'
            }`} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="block w-full pl-10 pr-3 py-2.5 border-0 rounded-lg bg-white focus:outline-none focus:ring-0"
            placeholder="Search stadiums..."
          />
        </div>
        
        <div className="w-full md:w-48">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
          >
            <option value="name">Sort by: Name</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="rating">Highest Rating</option>
          </select>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white p-4 rounded-lg shadow-md border border-gray-200 mb-6 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                >
                  <option value="">All Cities</option>
                  {availableCities.map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Price (DH)</label>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                  placeholder="Minimum price"
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Price (DH)</label>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                  placeholder="Maximum price"
                  min="0"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={resetFilters}
                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
              >
                <X className="h-5 w-5" />
                Reset
              </button>
              <button
                onClick={fetchStadiums}
                className="px-4 py-2 bg-blue-600 rounded-lg font-medium text-white hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stadiums List */}
      {filteredStadiums.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-sm p-8 text-center"
        >
          <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
            <Home className="w-full h-full" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No stadiums found</h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || cityFilter || minPrice || maxPrice 
              ? "Try adjusting your search or filters" 
              : "No stadiums available yet"}
          </p>
          <Link
            to="/create-stadium"
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            <PlusCircle className="h-5 w-5 mr-2" />
            Add Your First Stadium
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredStadiums.map(stadium => (
            <motion.div 
              key={stadium._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all border border-gray-100"
            >
              <div className="relative h-48 w-full group">
                {stadium.image ? (
                  <img 
                    src={stadium.image} 
                    alt={stadium.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                    <Home className="h-16 w-16 text-gray-300" />
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <h3 className="text-lg font-bold text-white">{stadium.name}</h3>
                </div>
              </div>
              
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center mb-1">
                      <MapPin className="h-4 w-4 mr-1.5 text-blue-500" />
                      <span className="text-sm text-gray-600">{stadium.city}</span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-1">
                      {stadium.address || 'Address not specified'}
                    </p>
                  </div>
                  <span className="text-lg font-semibold text-blue-600 whitespace-nowrap">
                    {stadium.pricePerHour} DH/h
                  </span>
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center text-sm text-gray-500">
                      <Star className="h-4 w-4 mr-1 text-yellow-400 fill-yellow-400" />
                      <span>{stadium.rating || 'N/A'}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <UsersIcon className="h-4 w-4 mr-1 text-blue-400" />
                      <span>{stadium.capacity || '?'}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link
                      to={`/edit-stadium/${stadium._id}`}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="h-5 w-5" />
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedStadium(stadium);
                        setDeleteModalOpen(true);
                      }}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteModalOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setDeleteModalOpen(false)}
            />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">Confirm Deletion</h3>
                    <button
                      onClick={() => setDeleteModalOpen(false)}
                      className="text-gray-400 hover:text-gray-500 rounded-full p-1 hover:bg-gray-100"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="mb-6">
                    <p className="text-gray-600">
                      You're about to permanently delete <span className="font-semibold text-gray-800">{selectedStadium?.name}</span>.
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                      This will remove all associated data and cannot be undone.
                    </p>
                  </div>
                  
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setDeleteModalOpen(false)}
                      className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDelete}
                      className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 rounded-lg font-medium text-white hover:from-red-700 hover:to-red-600 transition-colors shadow-md"
                    >
                      Delete Stadium
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StadiumsAdmin;