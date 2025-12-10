import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import geoLocationService from '../services/geoLocationService';
import MapView from '../components/MapView';
import Navigation from '../components/Navigation';
import AccountInfo from '../components/AccountInfo';
import LocationInfoCard from '../components/LocationInfoCard';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // Geolocation states
  const [geoData, setGeoData] = useState(null);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState(null);
  
  // Search states
  const [searchIP, setSearchIP] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [currentUserIP, setCurrentUserIP] = useState(null);
  
  // History states
  const [searchHistory, setSearchHistory] = useState([]);
  const [selectedHistoryItems, setSelectedHistoryItems] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    fetchUserGeolocation();
    loadSearchHistory();
  }, []);

  const loadSearchHistory = () => {
    const history = geoLocationService.getSearchHistory();
    setSearchHistory(history);
  };

  const fetchUserGeolocation = async () => {
    try {
      setGeoLoading(true);
      setGeoError(null);
      
      const data = await geoLocationService.getGeolocation();
      const formattedData = geoLocationService.formatGeolocationData(data);
      setGeoData(formattedData);
      setCurrentUserIP(data.ip);
    } catch (error) {
      console.error('Geolocation error:', error);
      setGeoError(error.message);
    } finally {
      setGeoLoading(false);
    }
  };

  const handleSearchIP = async (e) => {
    e.preventDefault();
    
    if (!searchIP.trim()) {
      setGeoError('Please enter an IP address');
      return;
    }

    try {
      setIsSearching(true);
      setGeoError(null);
      
      const data = await geoLocationService.getGeolocationByIP(searchIP.trim());
      const formattedData = geoLocationService.formatGeolocationData(data);
      setGeoData(formattedData);
      
      // Add to search history
      const updatedHistory = geoLocationService.addToSearchHistory({
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country,
        latitude: formattedData.latitude,
        longitude: formattedData.longitude
      });
      setSearchHistory(updatedHistory);
      
    } catch (error) {
      console.error('Search error:', error);
      setGeoError(error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchIP('');
    setGeoError(null);
    fetchUserGeolocation();
  };

  const handleSelectFromHistory = async (item) => {
    setSearchIP(item.ip);
    try {
      setIsSearching(true);
      setGeoError(null);
      
      const data = await geoLocationService.getGeolocationByIP(item.ip);
      const formattedData = geoLocationService.formatGeolocationData(data);
      setGeoData(formattedData);
    } catch (error) {
      console.error('History selection error:', error);
      setGeoError(error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleToggleSelectItem = (ip) => {
    setSelectedHistoryItems(prev => {
      if (prev.includes(ip)) {
        return prev.filter(item => item !== ip);
      } else {
        return [...prev, ip];
      }
    });
  };

  const handleToggleSelectAll = () => {
    if (selectAll) {
      setSelectedHistoryItems([]);
    } else {
      setSelectedHistoryItems(searchHistory.map(item => item.ip));
    }
    setSelectAll(!selectAll);
  };

  useEffect(() => {
    // Update selectAll state based on selectedHistoryItems
    if (searchHistory.length > 0 && selectedHistoryItems.length === searchHistory.length) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }
  }, [selectedHistoryItems, searchHistory]);

  const handleDeleteSelected = () => {
    if (selectedHistoryItems.length === 0) return;
    
    const updatedHistory = geoLocationService.removeMultipleFromHistory(selectedHistoryItems);
    setSearchHistory(updatedHistory);
    setSelectedHistoryItems([]);
    setSelectAll(false);
  };

  const handleClearHistory = () => {
    geoLocationService.clearSearchHistory();
    setSearchHistory([]);
    setSelectedHistoryItems([]);
    setSelectAll(false);
  };

  const handleRemoveFromHistory = (ip) => {
    const updatedHistory = geoLocationService.removeFromHistory(ip);
    setSearchHistory(updatedHistory);
    setSelectedHistoryItems(prev => prev.filter(item => item !== ip));
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  const isShowingUserIP = geoData?.ip === currentUserIP;
  const hasValidCoordinates = geoData && geoLocationService.isValidCoordinates(geoData.latitude, geoData.longitude);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-4 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Account Information Card */}
          <AccountInfo user={user} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Geolocation Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Geolocation Information Card */}
              <LocationInfoCard 
                geoData={geoData}
                geoLoading={geoLoading}
                geoError={geoError}
                isShowingUserIP={isShowingUserIP}
              />

              {/* Map View */}
              {!geoLoading && !geoError && hasValidCoordinates && (
                <MapView
                  latitude={geoData.latitude}
                  longitude={geoData.longitude}
                  city={geoData.city}
                  country={geoData.country}
                  ip={geoData.ip}
                />
              )}


            </div>

            {/* Right Column - Search History */}
            <div className="lg:col-span-1 ">
              {/* IP Search Section */}
              <div className='sticky top-6 space-y-4'>
                <div className="bg-white shadow sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                        IP Address Lookup
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Search for geolocation information by IP address
                    </p>
                    </div>
                    <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <form onSubmit={handleSearchIP} className="space-y-4">
                        <div>
                        <label htmlFor="ip-search" className="block text-sm font-medium text-gray-700 mb-2">
                            Enter IP Address
                        </label>
                        <div className="flex gap-2">
                            <input
                            id="ip-search"
                            type="text"
                            value={searchIP}
                            onChange={(e) => setSearchIP(e.target.value)}
                            placeholder="e.g., 8.8.8.8"
                            className="flex-1 appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                            <button
                            type="submit"
                            disabled={isSearching}
                            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                                isSearching ? 'opacity-75 cursor-not-allowed' : ''
                            }`}
                            >
                            {isSearching ? (
                                <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Searching...
                                </>
                            ) : (
                                <>
                                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Search
                                </>
                            )}
                            </button>
                            {!isShowingUserIP && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                Clear
                            </button>
                            )}
                        </div>
                        </div>
                    </form>

                    {isShowingUserIP && (
                        <div className="mt-3 flex items-center text-sm text-green-600">
                        <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Showing your current IP address
                        </div>
                    )}
                    </div>
                </div>
                <div className="bg-white shadow sm:rounded-lg ">
                    <div className="px-4 py-5 sm:px-6">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                            Search History
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Recent IP lookups
                        </p>
                        </div>
                    </div>
                    {searchHistory.length > 0 && (
                        <div className="mt-3 flex items-center justify-between">
                        <label className="flex items-center text-sm text-gray-600">
                            <input
                            type="checkbox"
                            checked={selectAll}
                            onChange={handleToggleSelectAll}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mr-2"
                            />
                            Select All
                        </label>
                        <div className="flex gap-2">
                            {selectedHistoryItems.length > 0 && (
                            <button
                                onClick={handleDeleteSelected}
                                className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-700 bg-red-50 rounded hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                            >
                                <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete ({selectedHistoryItems.length})
                            </button>
                            )}
                            <button
                            onClick={handleClearHistory}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                            Clear All
                            </button>
                        </div>
                        </div>
                    )}
                    </div>
                    <div className="border-t border-gray-200">
                    {searchHistory.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-500">No search history yet</p>
                        <p className="mt-1 text-xs text-gray-400">Search for an IP to get started</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                        {searchHistory.map((item, index) => (
                            <li key={index} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center">
                                <input
                                type="checkbox"
                                checked={selectedHistoryItems.includes(item.ip)}
                                onChange={() => handleToggleSelectItem(item.ip)}
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mr-3"
                                />
                                <button
                                onClick={() => handleSelectFromHistory(item)}
                                className="flex-1 text-left"
                                >
                                <div className="flex items-center">
                                    <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-900 font-mono">
                                        {item.ip}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {item.city}, {item.country}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {item.searchedAt}
                                    </p>
                                    </div>
                                </div>
                                </button>
                                <button
                                onClick={() => handleRemoveFromHistory(item.ip)}
                                className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
                                title="Remove from history"
                                >
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                </button>
                            </div>
                            </li>
                        ))}
                        </ul>
                    )}
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;