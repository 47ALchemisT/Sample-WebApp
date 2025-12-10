/**
 * Geolocation Service
 * Handles geolocation data fetching from ipinfo.io
 */

const geoLocationService = {
  /**
   * Get current geolocation information
   * @returns {Promise<Object>} Geolocation data
   */
  async getGeolocation() {
    try {
      const response = await fetch('https://ipinfo.io/geo');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw this.handleError(error);
    }
  },

  /**
   * Get geolocation by specific IP address
   * @param {string} ipAddress - IP address to lookup
   * @returns {Promise<Object>} Geolocation data
   */
  async getGeolocationByIP(ipAddress) {
    try {
      // Validate IP address format
      if (!this.isValidIP(ipAddress)) {
        throw new Error('Invalid IP address format');
      }

      const response = await fetch(`https://ipinfo.io/${ipAddress}/geo`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('IP address not found');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Check if the response contains an error
      if (data.error) {
        throw new Error(data.error.message || 'Failed to fetch IP information');
      }
      
      return data;
    } catch (error) {
      throw this.handleError(error);
    }
  },

  /**
   * Validate IP address format (IPv4 and IPv6)
   * @param {string} ip - IP address to validate
   * @returns {boolean} True if valid IP address
   */
  isValidIP(ip) {
    if (!ip || typeof ip !== 'string') return false;

    // IPv4 validation
    const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (ipv4Pattern.test(ip)) {
      const parts = ip.split('.');
      return parts.every(part => {
        const num = parseInt(part, 10);
        return num >= 0 && num <= 255;
      });
    }

    // IPv6 validation (simplified)
    const ipv6Pattern = /^([\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}$|^::1$|^::$/;
    if (ipv6Pattern.test(ip)) {
      return true;
    }

    // IPv6 compressed format
    const ipv6CompressedPattern = /^([\da-fA-F]{1,4}:){1,7}:$|^:((:[\da-fA-F]{1,4}){1,7}|:)$|^([\da-fA-F]{1,4}:){1,6}:[\da-fA-F]{1,4}$/;
    return ipv6CompressedPattern.test(ip);
  },

  /**
   * Parse coordinates from location string
   * @param {string} loc - Location string in format "lat,lng"
   * @returns {Object} Object with latitude and longitude
   */
  parseCoordinates(loc) {
    if (!loc) return { latitude: null, longitude: null };
    
    const [latitude, longitude] = loc.split(',').map(coord => parseFloat(coord.trim()));
    return { latitude, longitude };
  },

  /**
   * Check if coordinates are valid for mapping
   * @param {number} latitude - Latitude value
   * @param {number} longitude - Longitude value
   * @returns {boolean} True if valid coordinates
   */
  isValidCoordinates(latitude, longitude) {
    return (
      latitude !== null &&
      longitude !== null &&
      !isNaN(latitude) &&
      !isNaN(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  },

  /**
   * Format geolocation data for display
   * @param {Object} geoData - Raw geolocation data
   * @returns {Object} Formatted geolocation data
   */
  formatGeolocationData(geoData) {
    if (!geoData) return null;

    const coordinates = this.parseCoordinates(geoData.loc);

    return {
      ip: geoData.ip || 'N/A',
      city: geoData.city || 'N/A',
      region: geoData.region || 'N/A',
      country: geoData.country || 'N/A',
      location: geoData.loc || 'N/A',
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      timezone: geoData.timezone || 'N/A',
      organization: geoData.org || null,
      postal: geoData.postal || null,
      hostname: geoData.hostname || null
    };
  },

  /**
   * Get search history from localStorage
   * @returns {Array} Array of search history items
   */
  getSearchHistory() {
    try {
      const history = localStorage.getItem('ip_search_history');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error reading search history:', error);
      return [];
    }
  },

  /**
   * Add search to history
   * @param {Object} searchData - Search data to add
   * @param {string} searchData.ip - IP address
   * @param {string} searchData.city - City
   * @param {string} searchData.country - Country
   * @param {string} searchData.region - Region
   * @param {number} searchData.latitude - Latitude
   * @param {number} searchData.longitude - Longitude
   */
  addToSearchHistory(searchData) {
    try {
      const history = this.getSearchHistory();
      
      // Check if IP already exists in history
      const existingIndex = history.findIndex(item => item.ip === searchData.ip);
      
      const newEntry = {
        ...searchData,
        timestamp: new Date().toISOString(),
        searchedAt: new Date().toLocaleString()
      };

      if (existingIndex !== -1) {
        // Update existing entry
        history[existingIndex] = newEntry;
      } else {
        // Add new entry at the beginning
        history.unshift(newEntry);
      }

      // Keep only last 10 searches
      const limitedHistory = history.slice(0, 10);
      
      localStorage.setItem('ip_search_history', JSON.stringify(limitedHistory));
      return limitedHistory;
    } catch (error) {
      console.error('Error saving search history:', error);
      return this.getSearchHistory();
    }
  },

  /**
   * Clear search history
   */
  clearSearchHistory() {
    try {
      localStorage.removeItem('ip_search_history');
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  },

  /**
   * Remove specific item from search history
   * @param {string} ip - IP address to remove
   */
  removeFromHistory(ip) {
    try {
      const history = this.getSearchHistory();
      const updatedHistory = history.filter(item => item.ip !== ip);
      localStorage.setItem('ip_search_history', JSON.stringify(updatedHistory));
      return updatedHistory;
    } catch (error) {
      console.error('Error removing from search history:', error);
      return this.getSearchHistory();
    }
  },

  /**
   * Remove multiple items from search history
   * @param {Array<string>} ips - Array of IP addresses to remove
   */
  removeMultipleFromHistory(ips) {
    try {
      const history = this.getSearchHistory();
      const updatedHistory = history.filter(item => !ips.includes(item.ip));
      localStorage.setItem('ip_search_history', JSON.stringify(updatedHistory));
      return updatedHistory;
    } catch (error) {
      console.error('Error removing multiple from history:', error);
      return this.getSearchHistory();
    }
  },

  /**
   * Handle API errors
   * @private
   * @param {Error} error - Error object
   * @throws {Error} Formatted error
   */
  handleError(error) {
    let errorMessage = 'Failed to fetch geolocation data';
    
    if (error.message === 'Invalid IP address format') {
      errorMessage = 'Please enter a valid IP address (e.g., 8.8.8.8)';
    } else if (error.message === 'IP address not found') {
      errorMessage = 'Unable to find information for this IP address';
    } else if (error.message.includes('HTTP error')) {
      errorMessage = 'Unable to retrieve location information. Please try again later.';
    } else if (error.message.includes('fetch')) {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.name === 'TypeError') {
      errorMessage = 'Invalid response from geolocation service.';
    }
    
    const errorWithMessage = new Error(errorMessage);
    errorWithMessage.originalError = error;
    throw errorWithMessage;
  }
};

export default geoLocationService;