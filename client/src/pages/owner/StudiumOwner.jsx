import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, DollarSign, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../../lib/axios';

const StadiumsOwner = () => {
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOwnerStadiums = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/stadium/owner/stadiums', {
          withCredentials: true
        });
        console.log('Fetched Stadiums:', response.data);
        setStadiums(response.data);
      } catch (err) {
        console.error('Error fetching stadiums:', err);
        setError(err.response?.data?.message || 'Failed to fetch stadiums');
        toast.error('Failed to load your stadiums');
      } finally {
        setLoading(false);
      }
    };

    fetchOwnerStadiums();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6">
        <div className="flex items-center">
          <div className="text-red-500 mr-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-red-700">Error loading stadiums</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <h2 className="text-2xl font-bold text-gray-800">My Stadiums</h2>
      
      {stadiums.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-200">
          <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
            <MapPin className="w-full h-full" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No stadiums yet</h3>
          <p className="text-gray-500 mb-4">You haven't added any stadiums to your account</p>
          <Link
            to="/owner/stadiums/new"
            className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            Add Your First Stadium
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stadiums.map(stadium => (
            <div key={stadium._id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              <div className="h-48 w-full overflow-hidden bg-gray-100">
                {stadium.image && (
                  <img 
                    src={stadium.image} 
                    alt={stadium.name} 
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{stadium.name}</h3>
                  <span className="text-sm text-gray-600">{stadium.city}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600 mb-3">
                  <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                  <span className="truncate">{stadium.address}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <DollarSign className="w-4 h-4 mr-1 text-gray-400" />
                  <span>{stadium.pricePerHour} DH/hour</span>
                </div>
                
          <div className="flex flex-col sm:flex-row gap-2 mt-4">
  <Link
    to={`/reservations/${stadium._id}`}
    className="flex-1 flex items-center justify-center px-4 py-2 bg-yellow-500 hover:bg-yellow-700 text-white rounded-lg transition-all text-sm font-medium"
  >
    <Calendar className="w-4 h-4 mr-2" />
    View Reservations
  </Link>

  <Link
    to={`/owner/stadium/${stadium._id}/calendar`}
    className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all text-sm font-medium"
  >
    <Calendar className="w-4 h-4 mr-2" />
    View Calendar
  </Link>
</div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StadiumsOwner;