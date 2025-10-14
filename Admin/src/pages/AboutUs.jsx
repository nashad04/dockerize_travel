import React, { useState, useEffect } from 'react';
import { Shield, Heart, Award, TrendingUp, Plus, Edit2, Trash2, Save, X, Eye, Loader2 } from 'lucide-react';
import { BackendUrl } from "../BackendUrl";

const AboutUsAdmin = () => {
  // API Base URL
  const API_BASE_URL = `${BackendUrl}/api`;

  // Main content state
  const [mainContent, setMainContent] = useState({
    title: '',
    paragraph1: '',
    paragraph2: '',
    visionTitle: '',
    visionText: ''
  });

  // Reasons/Features state
  const [reasons, setReasons] = useState([]);
  const [editingReason, setEditingReason] = useState(null);
  const [newReason, setNewReason] = useState({
    icon: 'Shield',
    title: '',
    description: ''
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Available icons
  const availableIcons = [
    { name: 'Shield', component: Shield },
    { name: 'Heart', component: Heart },
    { name: 'Award', component: Award },
    { name: 'TrendingUp', component: TrendingUp }
  ];

  // Helper function to get CSRF token (for Django)
  const getCookie = (name) => {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  };

  // Fetch data from backend on component mount
  useEffect(() => {
    fetchAboutData();
  }, []);

  // Fetch complete About Us data
  const fetchAboutData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/about/complete/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session auth
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Response error:', errorData);
        throw new Error(`Failed to fetch data: ${response.status}`);
      }

      const data = await response.json();
      
      // Set main content
      if (data.main_content) {
        setMainContent({
          title: data.main_content.title || '',
          paragraph1: data.main_content.paragraph1 || '',
          paragraph2: data.main_content.paragraph2 || '',
          visionTitle: data.main_content.vision_title || '',
          visionText: data.main_content.vision_text || ''
        });
      }
      
      // Set features/reasons
      if (data.features) {
        setReasons(data.features.map(feature => ({
          id: feature.id,
          icon: feature.icon,
          title: feature.title,
          description: feature.description,
          order: feature.order || 0,
          is_active: feature.is_active !== undefined ? feature.is_active : true
        })));
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(`Failed to load About Us data: ${error.message}`);
      setLoading(false);
    }
  };

  // Handle main content changes
  const handleMainContentChange = (field, value) => {
    setMainContent(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Add new reason - API call with better error handling
  const handleAddReason = async () => {
    if (!newReason.title || !newReason.description) {
      alert('Please fill in all fields');
      return;
    }

    setSaveStatus('saving');
    
    try {
      // Prepare the request body
      const requestBody = {
        icon: newReason.icon,
        title: newReason.title,
        description: newReason.description,
        is_active: true,
        order: reasons.length // Set order based on current count
      };

      console.log('Sending request to create feature:', requestBody);

      const response = await fetch(`${API_BASE_URL}/about/features/create/`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'), // Add CSRF token for Django
        },
        credentials: 'include', // Include cookies
        body: JSON.stringify(requestBody)
      });

      // Log the response for debugging
      const responseText = await response.text();
      console.log('Response status:', response.status);
      console.log('Response text:', responseText);

      if (!response.ok) {
        // Try to parse error message
        let errorMessage = 'Failed to create feature';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorData.error || errorMessage;
          if (errorData.errors) {
            errorMessage = Object.values(errorData.errors).flat().join(', ');
          }
        } catch (e) {
          errorMessage = `Server error: ${response.status}`;
        }
        throw new Error(errorMessage);
      }

      // Parse the successful response
      let createdFeature;
      try {
        createdFeature = JSON.parse(responseText);
      } catch (e) {
        throw new Error('Invalid response from server');
      }
      
      // Add the new feature to the list
      setReasons([...reasons, {
        id: createdFeature.id,
        icon: createdFeature.icon || newReason.icon,
        title: createdFeature.title || newReason.title,
        description: createdFeature.description || newReason.description,
        order: createdFeature.order || reasons.length,
        is_active: createdFeature.is_active !== undefined ? createdFeature.is_active : true
      }]);
      
      // Reset form and close modal
      setNewReason({ icon: 'Shield', title: '', description: '' });
      setShowAddModal(false);
      
      // Show success message
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error creating feature:', error);
      alert(`Error creating feature: ${error.message}`);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Delete reason - API call with better error handling
  const handleDeleteReason = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feature?')) {
      return;
    }

    setSaveStatus('saving');

    try {
      const response = await fetch(`${API_BASE_URL}/about/features/${id}/delete/`, {
        method: 'DELETE',
        headers: {
          'X-CSRFToken': getCookie('csrftoken'), // Add CSRF token for Django
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Delete error:', errorText);
        throw new Error(`Failed to delete feature: ${response.status}`);
      }

      // Remove from local state
      setReasons(reasons.filter(r => r.id !== id));
      
      // Show success message
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error deleting feature:', error);
      alert(`Error deleting feature: ${error.message}`);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Update reason - local state update
  const handleUpdateReason = (id, field, value) => {
    setReasons(reasons.map(r => 
      r.id === id ? { ...r, [field]: value } : r
    ));
  };

  // Save individual feature changes with better error handling
  const handleSaveFeature = async (id) => {
    const feature = reasons.find(r => r.id === id);
    if (!feature) return;

    setSaveStatus('saving');

    try {
      const requestBody = {
        icon: feature.icon,
        title: feature.title,
        description: feature.description,
        is_active: feature.is_active !== undefined ? feature.is_active : true,
        order: feature.order || 0
      };

      console.log('Updating feature:', requestBody);

      const response = await fetch(`${API_BASE_URL}/about/features/${id}/update/`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        credentials: 'include',
        body: JSON.stringify(requestBody)
      });

      const responseText = await response.text();
      console.log('Update response:', responseText);

      if (!response.ok) {
        let errorMessage = 'Failed to update feature';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          errorMessage = `Server error: ${response.status}`;
        }
        throw new Error(errorMessage);
      }

      let updatedFeature;
      try {
        updatedFeature = JSON.parse(responseText);
      } catch (e) {
        throw new Error('Invalid response from server');
      }
      
      // Update local state with response
      setReasons(reasons.map(r => 
        r.id === id ? {
          ...updatedFeature,
          id: updatedFeature.id
        } : r
      ));
      
      setEditingReason(null);
      
      // Show success message
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error updating feature:', error);
      alert(`Error updating feature: ${error.message}`);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Save all changes - API call with better error handling
  const handleSaveAll = async () => {
    setSaveStatus('saving');
    
    try {
      const requestBody = {
        mainContent: {
          title: mainContent.title,
          paragraph1: mainContent.paragraph1,
          paragraph2: mainContent.paragraph2,
          visionTitle: mainContent.visionTitle,
          visionText: mainContent.visionText
        },
        reasons: reasons.map(r => ({
          id: r.id,
          icon: r.icon,
          title: r.title,
          description: r.description,
          is_active: r.is_active !== undefined ? r.is_active : true,
          order: r.order || 0
        }))
      };

      console.log('Saving all changes:', requestBody);

      const response = await fetch(`${API_BASE_URL}/about/save-all/`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        credentials: 'include',
        body: JSON.stringify(requestBody)
      });

      const responseText = await response.text();
      console.log('Save all response:', responseText);

      if (!response.ok) {
        let errorMessage = 'Failed to save changes';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          errorMessage = `Server error: ${response.status}`;
        }
        throw new Error(errorMessage);
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        // If response is not JSON, assume success
        result = { status: 'success' };
      }
      
      if (result.status === 'success' || response.ok) {
        setSaveStatus('saved');
        
        // Optionally refresh data from server
        await fetchAboutData();
      } else {
        setSaveStatus('error');
      }
      
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving changes:', error);
      alert(`Error saving changes: ${error.message}`);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Get icon component
  const getIconComponent = (iconName) => {
    const icon = availableIcons.find(i => i.name === iconName);
    return icon ? icon.component : Shield;
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading About Us content...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !mainContent.title && reasons.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="bg-red-100 text-red-700 p-4 rounded-lg max-w-md">
            <p className="font-semibold mb-2">Error</p>
            <p>{error}</p>
            <button 
              onClick={fetchAboutData}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Rest of your component remains the same...
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">About Us Management</h1>
              <p className="text-gray-600 mt-2">Manage your About Us page content</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchAboutData}
                className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                <Loader2 size={20} />
                Refresh
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                <Eye size={20} />
                {showPreview ? 'Hide Preview' : 'Preview'}
              </button>
              <button
                onClick={handleSaveAll}
                disabled={saveStatus === 'saving'}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saveStatus === 'saving' ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Save size={20} />
                )}
                {saveStatus === 'saving' ? 'Saving...' : 'Save All Changes'}
              </button>
            </div>
          </div>
          
          {/* Save Status */}
          {saveStatus && saveStatus !== 'saving' && (
            <div className={`mt-4 p-3 rounded-lg ${
              saveStatus === 'saved' ? 'bg-green-100 text-green-700' :
              'bg-red-100 text-red-700'
            }`}>
              {saveStatus === 'saved' ? 'Changes saved successfully!' :
               'Error saving changes. Please check the console for details.'}
            </div>
          )}
        </div>

        {/* Preview Section */}
        {showPreview && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Preview</h2>
            <div className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
              <h3 className="text-3xl font-bold text-gray-800 mb-4">{mainContent.title || 'About Us'}</h3>
              <p className="text-gray-600 mb-4">{mainContent.paragraph1 || 'No content yet...'}</p>
              <p className="text-gray-600 mb-4">{mainContent.paragraph2 || 'No content yet...'}</p>
              <div className="bg-gradient-to-br from-teal-500 to-green-400 p-6 rounded-lg text-white mt-6">
                <h4 className="text-xl font-bold mb-2">{mainContent.visionTitle || 'Our Vision'}</h4>
                <p>{mainContent.visionText || 'No vision text yet...'}</p>
              </div>
              
              <div className="mt-6">
                <h4 className="text-xl font-bold mb-4 text-gray-800">Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reasons.map(reason => {
                    const IconComponent = getIconComponent(reason.icon);
                    return (
                      <div key={reason.id} className="flex items-start gap-3">
                        <div className="bg-gradient-to-br from-orange-400 to-yellow-400 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-gray-800">{reason.title}</h5>
                          <p className="text-sm text-gray-600">{reason.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Main Content</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Page Title
              </label>
              <input
                type="text"
                value={mainContent.title}
                onChange={(e) => handleMainContentChange('title', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter page title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First Paragraph
              </label>
              <textarea
                value={mainContent.paragraph1}
                onChange={(e) => handleMainContentChange('paragraph1', e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter first paragraph content"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Second Paragraph
              </label>
              <textarea
                value={mainContent.paragraph2}
                onChange={(e) => handleMainContentChange('paragraph2', e.target.value)}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter second paragraph content"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vision Title
                </label>
                <input
                  type="text"
                  value={mainContent.visionTitle}
                  onChange={(e) => handleMainContentChange('visionTitle', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter vision title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vision Text
                </label>
                <textarea
                  value={mainContent.visionText}
                  onChange={(e) => handleMainContentChange('visionText', e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter vision text"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Features/Reasons Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Features / Why Choose Us</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              <Plus size={20} />
              Add New Feature
            </button>
          </div>

          {reasons.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No features added yet. Click "Add New Feature" to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reasons.map((reason) => {
                const IconComponent = getIconComponent(reason.icon);
                return (
                  <div key={reason.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="bg-gradient-to-br from-orange-400 to-yellow-400 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          {editingReason === reason.id ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={reason.title}
                                onChange={(e) => handleUpdateReason(reason.id, 'title', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Feature title"
                              />
                              <textarea
                                value={reason.description}
                                onChange={(e) => handleUpdateReason(reason.id, 'description', e.target.value)}
                                rows="2"
                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Feature description"
                              />
                              <select
                                value={reason.icon}
                                onChange={(e) => handleUpdateReason(reason.id, 'icon', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                {availableIcons.map(icon => (
                                  <option key={icon.name} value={icon.name}>
                                    {icon.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <>
                              <h3 className="font-semibold text-gray-800">{reason.title}</h3>
                              <p className="text-sm text-gray-600 mt-1">{reason.description}</p>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-2">
                        {editingReason === reason.id ? (
                          <>
                            <button
                              onClick={() => handleSaveFeature(reason.id)}
                              className="text-green-500 hover:text-green-600 transition"
                              title="Save changes"
                            >
                              <Save size={18} />
                            </button>
                            <button
                              onClick={() => setEditingReason(null)}
                              className="text-gray-500 hover:text-gray-600 transition"
                              title="Cancel"
                            >
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setEditingReason(reason.id)}
                            className="text-blue-500 hover:text-blue-600 transition"
                            title="Edit feature"
                          >
                            <Edit2 size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteReason(reason.id)}
                          className="text-red-500 hover:text-red-600 transition"
                          title="Delete feature"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add New Reason Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Add New Feature</h3>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewReason({ icon: 'Shield', title: '', description: '' });
                  }}
                  className="text-gray-500 hover:text-gray-700 transition"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Icon
                  </label>
                  <select
                    value={newReason.icon}
                    onChange={(e) => setNewReason({ ...newReason, icon: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableIcons.map(icon => (
                      <option key={icon.name} value={icon.name}>
                        {icon.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newReason.title}
                    onChange={(e) => setNewReason({ ...newReason, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter feature title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={newReason.description}
                    onChange={(e) => setNewReason({ ...newReason, description: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter feature description"
                  />
                </div>
                
                <div className="flex gap-3 justify-end pt-4">
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      setNewReason({ icon: 'Shield', title: '', description: '' });
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddReason}
                    disabled={!newReason.title || !newReason.description}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Feature
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AboutUsAdmin;