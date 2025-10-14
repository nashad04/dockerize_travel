import React, { useState, useEffect } from 'react';
import { Mail, Phone, MessageCircle, MapPin, Edit2, Trash2, Save, X, Loader, AlertCircle, Plus, Filter } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000/api';

export default function ContactAdminPanel() {
  const [contacts, setContacts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [currentContact, setCurrentContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const iconMap = {
    Mail: Mail,
    Phone: Phone,
    MessageCircle: MessageCircle,
    MapPin: MapPin
  };

  const emptyContact = {
    title: '',
    type: 'email',
    primary: '',
    secondary: '',
    description: '',
    icon: 'Mail',
    gradient: 'from-blue-500 to-blue-600'
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching from:', `${API_BASE_URL}/contact-admin/`);
      
      const response = await fetch(`${API_BASE_URL}/contact-admin/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Received non-JSON response:', text);
        throw new Error('Server returned non-JSON response. Check Django configuration.');
      }

      const result = await response.json();
      console.log('API Response:', result);
      
      if (result.success) {
        setContacts(result.data);
      } else {
        setError(result.error || 'Failed to fetch contacts');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchContactsByType = async (type) => {
    if (type === 'all') {
      fetchContacts();
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/contact-admin/filter/?type=${type}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setContacts(result.data);
      } else {
        setError(result.error || 'Failed to filter contacts');
      }
    } catch (err) {
      console.error('Filter error:', err);
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (type) => {
    setFilterType(type);
    fetchContactsByType(type);
  };

  const handleCreate = () => {
    setIsCreating(true);
    setCurrentContact({ ...emptyContact });
  };

  const handleEdit = (contact) => {
    setIsEditing(true);
    setCurrentContact({ ...contact });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/contact-admin/${id}/delete/`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setContacts(contacts.filter(c => c.id !== id));
      alert('Contact deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      setError(`Error deleting contact: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNew = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/contact-admin/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(currentContact),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setContacts([...contacts, result.data]);
        setIsCreating(false);
        setCurrentContact(null);
        alert('Contact created successfully');
      } else {
        setError(result.errors ? JSON.stringify(result.errors) : 'Failed to create contact');
      }
    } catch (err) {
      console.error('Create error:', err);
      setError(`Error creating contact: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUpdate = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/contact-admin/${currentContact.id}/update/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(currentContact),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setContacts(contacts.map(c => (c.id === currentContact.id ? result.data : c)));
        setIsEditing(false);
        setCurrentContact(null);
        alert('Contact updated successfully');
      } else {
        setError(result.errors ? JSON.stringify(result.errors) : 'Failed to update contact');
      }
    } catch (err) {
      console.error('Update error:', err);
      setError(`Error updating contact: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsCreating(false);
    setCurrentContact(null);
    setError(null);
  };

  const handleChange = (field, value) => {
    setCurrentContact({ ...currentContact, [field]: value });
  };

  if (loading && contacts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Error Alert */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold">Error</p>
                <p className="text-sm mt-1">{error}</p>
                <p className="text-xs mt-2 opacity-75">
                  Make sure Django is running on http://localhost:8000 and CORS is configured.
                </p>
              </div>
              <button 
                onClick={() => setError(null)} 
                className="text-red-700 hover:text-red-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Panel */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Contact Information Management
              </h1>
              <p className="text-gray-600">
                Manage your contact details displayed on the website
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchContacts}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Loader className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <button
                onClick={handleCreate}
                disabled={loading || isEditing || isCreating}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add New
              </button>
            </div>
          </div>

          {/* Filter */}
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Filter by type:</span>
              <div className="flex gap-2">
                {['all', 'email', 'phone', 'whatsapp', 'address'].map((type) => (
                  <button
                    key={type}
                    onClick={() => handleFilterChange(type)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                      filterType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {contacts.map((contact) => {
              const IconComponent = iconMap[contact.icon] || Mail;
              return (
                <div
                  key={contact.id}
                  className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`bg-gradient-to-br ${contact.gradient || 'from-blue-500 to-blue-600'} w-12 h-12 rounded-xl flex items-center justify-center shadow-lg`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-gray-800">{contact.title}</h4>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(contact)}
                            disabled={loading || isEditing || isCreating}
                            className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded transition-all disabled:opacity-50"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(contact.id)}
                            disabled={loading || isEditing || isCreating}
                            className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-all disabled:opacity-50"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-700 font-medium">{contact.primary}</p>
                      {contact.secondary && (
                        <p className="text-gray-600">{contact.secondary}</p>
                      )}
                      {contact.description && (
                        <p className="text-gray-500 text-sm mt-2">{contact.description}</p>
                      )}
                      <span className="inline-block mt-2 px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-xs font-medium">
                        {contact.type}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {contacts.length === 0 && !loading && !error && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No contacts found.</p>
              <p className="text-sm mt-2">Add your first contact by clicking the "Add New" button above.</p>
            </div>
          )}
        </div>

        {/* Edit/Create Form */}
        {(isEditing || isCreating) && currentContact && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-2 border-blue-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {isCreating ? 'Create New Contact' : 'Edit Contact'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={currentContact.title || ''}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Email Us"
                  required
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={currentContact.type || ''}
                  onChange={(e) => handleChange('type', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="address">Address</option>
                </select>
              </div>

              {/* Primary */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={currentContact.primary || ''}
                  onChange={(e) => handleChange('primary', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., contact@example.com"
                  required
                />
              </div>

              {/* Secondary */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Secondary (optional)
                </label>
                <input
                  type="text"
                  value={currentContact.secondary || ''}
                  onChange={(e) => handleChange('secondary', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Alternative contact"
                />
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={currentContact.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Available 24/7"
                  rows="3"
                />
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Icon
                </label>
                <select
                  value={currentContact.icon || ''}
                  onChange={(e) => handleChange('icon', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Mail">Mail</option>
                  <option value="Phone">Phone</option>
                  <option value="MessageCircle">MessageCircle</option>
                  <option value="MapPin">MapPin</option>
                </select>
              </div>

              {/* Gradient */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gradient
                </label>
                <select
                  value={currentContact.gradient || ''}
                  onChange={(e) => handleChange('gradient', e.target.value)}
                  className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="from-blue-500 to-blue-600">Blue</option>
                  <option value="from-green-500 to-green-600">Green</option>
                  <option value="from-purple-500 to-purple-600">Purple</option>
                  <option value="from-orange-500 to-orange-600">Orange</option>
                  <option value="from-red-500 to-red-600">Red</option>
                  <option value="from-pink-500 to-pink-600">Pink</option>
                  <option value="from-[#00A6A6] to-[#06D6A0]">Teal</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={isCreating ? handleSaveNew : handleSaveUpdate}
                disabled={loading || !currentContact.title || !currentContact.primary}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : (isCreating ? 'Create Contact' : 'Save Changes')}
              </button>
              <button
                onClick={handleCancel}
                disabled={loading}
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gray-400 transition-all disabled:opacity-50"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}