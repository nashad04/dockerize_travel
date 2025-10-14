import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, Save, X, Eye, Loader2, 
  Upload, Linkedin, Facebook, Instagram, 
  User, ChevronUp, ChevronDown 
} from 'lucide-react';
import { BackendUrl } from "../BackendUrl";

/**
 * OurTeamAdmin
 * - uses multipart/form-data to send image files directly to Django endpoints
 * - expects Django endpoints defined in your backend:
 *    GET  /api/team/members/
 *    POST /api/team/members/create/
 *    PUT  /api/team/members/<id>/update/
 *    DELETE /api/team/members/<id>/delete/
 *    POST /api/team/members/reorder/
 */

const OurTeamAdmin = () => {
  const API_BASE_URL = `${BackendUrl}/api`;

  const [teamMembers, setTeamMembers] = useState([]);
  const [editingMember, setEditingMember] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');
  const [error, setError] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    image: '',
    imageFile: null,
    bio: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    order: 0,
    is_active: true
  });

  const [editForm, setEditForm] = useState({
    id: null,
    name: '',
    role: '',
    image: '',
    imageFile: null,
    bio: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    order: 0,
    is_active: true
  });

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const buildImageUrl = (imagePath) => {
    if (!imagePath) return '';
    // If backend returns absolute URL use it, otherwise prepend BackendUrl
    if (imagePath.startsWith('http') || imagePath.startsWith('//')) return imagePath;
    // remove leading slash if present
    const trimmed = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${BackendUrl}/${trimmed}`;
  };

  const fetchTeamMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE_URL}/team/members/`);
      if (!resp.ok) throw new Error(`Failed to fetch (${resp.status})`);
      const data = await resp.json();
      // Normalize image paths to full URLs for frontend preview
      const normalized = data.map(d => ({
        ...d,
        image: d.image ? buildImageUrl(d.image) : '',
        // Ensure image_url is also properly set
        image_url: d.image_url ? buildImageUrl(d.image_url) : (d.image ? buildImageUrl(d.image) : '')
      }));
      setTeamMembers(normalized.sort((a,b)=> (a.order ?? 0) - (b.order ?? 0)));
    } catch (err) {
      console.error('Error fetching team members:', err);
      setError('Failed to load team members');
      setTeamMembers([]); // Clear any existing members on error
    } finally {
      setLoading(false);
    }
  };

  // Helper to safely parse JSON error response
  const safeParseJSON = async (resp) => {
    try {
      const text = await resp.text();
      try {
        return JSON.parse(text);
      } catch {
        return { detail: text || `HTTP ${resp.status}` };
      }
    } catch {
      return { detail: `HTTP ${resp.status}` };
    }
  };

  // CREATE: send FormData (multipart) to create endpoint
  const handleAddMember = async () => {
    if (!newMember.name || !newMember.role) {
      alert('Please fill at least name and role');
      return;
    }

    setSaveStatus('saving');
    setError(null);
    
    try {
      const form = new FormData();
      form.append('name', newMember.name.trim());
      form.append('role', newMember.role.trim());
      
      // Add optional fields only if they have values
      if (newMember.bio) form.append('bio', newMember.bio.trim());
      if (newMember.linkedin && newMember.linkedin.trim()) {
        form.append('linkedin', newMember.linkedin.trim());
      }
      if (newMember.facebook && newMember.facebook.trim()) {
        form.append('facebook', newMember.facebook.trim());
      }
      if (newMember.instagram && newMember.instagram.trim()) {
        form.append('instagram', newMember.instagram.trim());
      }
      
      // Order: calculate based on existing members
      const newOrder = teamMembers.length > 0 
        ? Math.max(...teamMembers.map(m => m.order || 0)) + 1 
        : 1;
      form.append('order', String(newOrder));
      
      // Boolean as string
      form.append('is_active', newMember.is_active ? 'true' : 'false');
      
      // Add image if present
      if (newMember.imageFile) {
        form.append('image', newMember.imageFile);
      }

      // Debug: Log what we're sending
      console.log('Sending team member data:');
      for (let [key, value] of form.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }

      const resp = await fetch(`${API_BASE_URL}/team/members/create/`, {
        method: 'POST',
        body: form
        // Don't set Content-Type header - browser will set it with boundary
      });

      const responseData = await safeParseJSON(resp);
      
      if (!resp.ok) {
        console.error('Server response:', responseData);
        throw new Error(
          responseData.detail || 
          responseData.error || 
          (typeof responseData === 'object' ? JSON.stringify(responseData) : responseData) ||
          `Request failed with status ${resp.status}`
        );
      }

      // Success - process the response
      const created = responseData;
      
      // Normalize the created member's image URL
      const normalized = {
        ...created,
        image: created.image ? buildImageUrl(created.image) : '',
        image_url: created.image_url ? buildImageUrl(created.image_url) : (created.image ? buildImageUrl(created.image) : '')
      };
      
      setTeamMembers(prev => [...prev, normalized].sort((a,b)=> (a.order ?? 0) - (b.order ?? 0)));

      // Reset form
      setNewMember({
        name: '',
        role: '',
        image: '',
        imageFile: null,
        bio: '',
        linkedin: '',
        facebook: '',
        instagram: '',
        order: 0,
        is_active: true
      });
      setImagePreview('');
      setShowAddModal(false);
      setSaveStatus('saved');
      setTimeout(()=>setSaveStatus(''), 2500);
      
    } catch (err) {
      console.error('Error creating team member:', err);
      setError(err.message);
      alert(`Failed to create team member: ${err.message}`);
      setSaveStatus('error');
      setTimeout(()=>setSaveStatus(''), 2500);
    }
  };

  // UPDATE: send FormData (multipart). Try PUT; if server refuses PUT multipart, fallback to POST with method override.
  const handleSaveMember = async () => {
    if (!editForm.name || !editForm.role) {
      alert('Please fill at least name and role');
      return;
    }

    setSaveStatus('saving');
    setError(null);
    
    try {
      const form = new FormData();
      form.append('name', editForm.name.trim());
      form.append('role', editForm.role.trim());
      
      if (editForm.bio) form.append('bio', editForm.bio.trim());
      if (editForm.linkedin && editForm.linkedin.trim()) {
        form.append('linkedin', editForm.linkedin.trim());
      }
      if (editForm.facebook && editForm.facebook.trim()) {
        form.append('facebook', editForm.facebook.trim());
      }
      if (editForm.instagram && editForm.instagram.trim()) {
        form.append('instagram', editForm.instagram.trim());
      }
      
      form.append('order', String(editForm.order || 0));
      form.append('is_active', editForm.is_active ? 'true' : 'false');
      
      if (editForm.imageFile) {
        form.append('image', editForm.imageFile);
      }

      const url = `${API_BASE_URL}/team/members/${editForm.id}/update/`;

      // Try PUT first
      let resp = await fetch(url, {
        method: 'PUT',
        body: form
      });

      // If server rejects multipart PUT, fallback to POST + override header
      if (!resp.ok && resp.status >= 400 && resp.status < 500) {
        resp = await fetch(url, {
          method: 'POST',
          headers: {
            'X-HTTP-Method-Override': 'PUT'
          },
          body: form
        });
      }

      const responseData = await safeParseJSON(resp);
      
      if (!resp.ok) {
        console.error('Update error response:', responseData);
        throw new Error(
          responseData.detail || 
          responseData.error || 
          JSON.stringify(responseData) || 
          `Status ${resp.status}`
        );
      }

      const updated = responseData;
      const normalized = {
        ...updated,
        image: updated.image ? buildImageUrl(updated.image) : '',
        image_url: updated.image_url ? buildImageUrl(updated.image_url) : (updated.image ? buildImageUrl(updated.image) : '')
      };
      
      setTeamMembers(prev => prev.map(m => m.id === normalized.id ? normalized : m));
      setEditingMember(null);
      setEditForm({
        id: null,
        name: '',
        role: '',
        image: '',
        imageFile: null,
        bio: '',
        linkedin: '',
        facebook: '',
        instagram: '',
        order: 0,
        is_active: true
      });
      setSaveStatus('saved');
      setTimeout(()=>setSaveStatus(''), 2500);
      
    } catch (err) {
      console.error('Error updating team member:', err);
      setError(err.message);
      alert(`Failed to update: ${err.message}`);
      setSaveStatus('error');
      setTimeout(()=>setSaveStatus(''), 2500);
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Are you sure you want to delete this team member?')) return;
    
    setSaveStatus('saving');
    setError(null);
    
    try {
      const resp = await fetch(`${API_BASE_URL}/team/members/${id}/delete/`, { 
        method: 'DELETE' 
      });
      
      if (!resp.ok) {
        const errorData = await safeParseJSON(resp);
        throw new Error(errorData.detail || errorData.error || `Delete failed (${resp.status})`);
      }
      
      setTeamMembers(prev => prev.filter(m => m.id !== id));
      setSaveStatus('saved');
      setTimeout(()=>setSaveStatus(''), 2000);
      
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message);
      alert('Failed to delete: ' + err.message);
      setSaveStatus('error');
      setTimeout(()=>setSaveStatus(''), 2000);
    }
  };

  const startEditingMember = (member) => {
    setEditingMember(member.id);
    setEditForm({
      id: member.id,
      name: member.name || '',
      role: member.role || '',
      image: member.image || member.image_url || '',
      imageFile: null,
      bio: member.bio || '',
      linkedin: member.linkedin || '',
      facebook: member.facebook || '',
      instagram: member.instagram || '',
      order: member.order ?? 0,
      is_active: member.is_active !== undefined ? member.is_active : true
    });
  };

  const cancelEditing = () => {
    setEditingMember(null);
    setEditForm({
      id: null,
      name: '',
      role: '',
      image: '',
      imageFile: null,
      bio: '',
      linkedin: '',
      facebook: '',
      instagram: '',
      order: 0,
      is_active: true
    });
  };

  // Reordering helpers
  const moveMemberUp = async (index) => {
    if (index === 0) return;
    const newMembers = [...teamMembers];
    [newMembers[index-1], newMembers[index]] = [newMembers[index], newMembers[index-1]];
    newMembers.forEach((m, idx) => m.order = idx + 1);
    setTeamMembers(newMembers);
    await saveOrder(newMembers);
  };

  const moveMemberDown = async (index) => {
    if (index === teamMembers.length - 1) return;
    const newMembers = [...teamMembers];
    [newMembers[index], newMembers[index+1]] = [newMembers[index+1], newMembers[index]];
    newMembers.forEach((m, idx) => m.order = idx + 1);
    setTeamMembers(newMembers);
    await saveOrder(newMembers);
  };

  const saveOrder = async (members) => {
    try {
      const resp = await fetch(`${API_BASE_URL}/team/members/reorder/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          member_ids: members.map(m => m.id),
          order: members.map(m => m.id)  // Some backends prefer this format
        })
      });
      
      if (!resp.ok) {
        const errorData = await safeParseJSON(resp);
        console.error('Failed to save order', errorData);
      }
    } catch (err) {
      console.error('Error saving order:', err);
    }
  };

  // File selection
  const handleNewImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }
    
    // Validate file size (e.g., max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('Image size should be less than 5MB');
      return;
    }
    
    setNewMember(prev => ({ ...prev, imageFile: file }));
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    
    // Clean up the URL when component unmounts or new image is selected
    return () => URL.revokeObjectURL(previewUrl);
  };

  const handleEditImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }
    
    // Validate file size
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('Image size should be less than 5MB');
      return;
    }
    
    setEditForm(prev => ({ ...prev, imageFile: file }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Team Management</h1>
              <p className="text-gray-600 mt-2">Manage your team members</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={fetchTeamMembers} 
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
                onClick={() => setShowAddModal(true)} 
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
              >
                <Plus size={20} />
                Add Team Member
              </button>
            </div>
          </div>

          {/* Status Messages */}
          {saveStatus && (
            <div className={`mt-4 p-3 rounded-lg ${
              saveStatus === 'saved' ? 'bg-green-100 text-green-700' :
              saveStatus === 'saving' ? 'bg-blue-100 text-blue-700' :
              'bg-red-100 text-red-700'
            }`}>
              {saveStatus === 'saved' ? 'Changes saved successfully!' :
               saveStatus === 'saving' ? 'Saving...' :
               'Error saving changes. Please try again.'}
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-100 text-red-700">
              Error: {error}
            </div>
          )}
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Preview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.filter(m => m.is_active).map(member => (
                <div key={member.id} className="bg-gray-50 rounded-lg p-4">
                  <img 
                    src={member.image_url || member.image || 'https://via.placeholder.com/150'} 
                    alt={member.name} 
                    className="w-full h-40 object-cover rounded-lg mb-3" 
                  />
                  <h3 className="font-bold text-gray-800">{member.name}</h3>
                  <p className="text-sm text-blue-600 mb-2">{member.role}</p>
                  <p className="text-xs text-gray-600">{member.bio}</p>
                  <div className="flex gap-2 mt-3">
                    {member.linkedin && (
                      <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                        <Linkedin className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                      </a>
                    )}
                    {member.facebook && (
                      <a href={member.facebook} target="_blank" rel="noopener noreferrer">
                        <Facebook className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                      </a>
                    )}
                    {member.instagram && (
                      <a href={member.instagram} target="_blank" rel="noopener noreferrer">
                        <Instagram className="w-4 h-4 text-gray-400 hover:text-pink-600" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Team list */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Team Members</h2>

          {teamMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No team members added yet.</p>
              <p className="text-sm">Click "Add Team Member" to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {teamMembers.map((member, index) => (
                <div 
                  key={member.id} 
                  className={`border rounded-lg p-4 ${!member.is_active ? 'opacity-50 bg-gray-50' : 'bg-white'}`}
                >
                  {editingMember === member.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                          <input 
                            type="text" 
                            value={editForm.name} 
                            onChange={(e)=>setEditForm({...editForm, name: e.target.value})} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                          <input 
                            type="text" 
                            value={editForm.role} 
                            onChange={(e)=>setEditForm({...editForm, role: e.target.value})} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                        <textarea 
                          value={editForm.bio} 
                          onChange={(e)=>setEditForm({...editForm, bio: e.target.value})} 
                          rows="2" 
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Image URL or Upload</label>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              value={editForm.image} 
                              onChange={(e)=>setEditForm({...editForm, image: e.target.value})} 
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                              placeholder="Image URL" 
                            />
                            <label className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer flex items-center gap-2">
                              <Upload className="w-5 h-5" />
                              <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handleEditImageSelect} 
                                className="hidden" 
                              />
                            </label>
                          </div>
                          {editForm.imageFile && (
                            <p className="text-sm text-green-600 mt-1">
                              New image selected: {editForm.imageFile.name}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={editForm.is_active} 
                            onChange={(e)=>setEditForm({...editForm, is_active: e.target.checked})} 
                            className="w-4 h-4" 
                            id={`active-${member.id}`}
                          />
                          <label htmlFor={`active-${member.id}`} className="text-sm font-medium text-gray-700">Active</label>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Linkedin className="inline w-4 h-4 mr-1" /> LinkedIn
                          </label>
                          <input 
                            type="text" 
                            value={editForm.linkedin} 
                            onChange={(e)=>setEditForm({...editForm, linkedin: e.target.value})} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Facebook className="inline w-4 h-4 mr-1" /> Facebook
                          </label>
                          <input 
                            type="text" 
                            value={editForm.facebook} 
                            onChange={(e)=>setEditForm({...editForm, facebook: e.target.value})} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Instagram className="inline w-4 h-4 mr-1" /> Instagram
                          </label>
                          <input 
                            type="text" 
                            value={editForm.instagram} 
                            onChange={(e)=>setEditForm({...editForm, instagram: e.target.value})} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={cancelEditing} 
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleSaveMember} 
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        >
                          <Save className="inline w-4 h-4 mr-1" /> Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        <img 
                          src={member.image_url || member.image || 'https://via.placeholder.com/100'} 
                          alt={member.name} 
                          className="w-20 h-20 object-cover rounded-lg" 
                        />
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-800">
                            {member.name}
                            {!member.is_active && (
                              <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">
                                Inactive
                              </span>
                            )}
                          </h3>
                          <p className="text-blue-600 font-medium">{member.role}</p>
                          <p className="text-gray-600 text-sm mt-1">{member.bio}</p>
                          <div className="flex gap-3 mt-2">
                            {member.linkedin && member.linkedin !== '#' && (
                              <a href={member.linkedin} target="_blank" rel="noopener noreferrer">
                                <Linkedin className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                              </a>
                            )}
                            {member.facebook && member.facebook !== '#' && (
                              <a href={member.facebook} target="_blank" rel="noopener noreferrer">
                                <Facebook className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                              </a>
                            )}
                            {member.instagram && member.instagram !== '#' && (
                              <a href={member.instagram} target="_blank" rel="noopener noreferrer">
                                <Instagram className="w-4 h-4 text-gray-400 hover:text-pink-600" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex flex-col">
                          <button 
                            onClick={() => moveMemberUp(index)} 
                            disabled={index === 0} 
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => moveMemberDown(index)} 
                            disabled={index === teamMembers.length - 1} 
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>
                        <button 
                          onClick={() => startEditingMember(member)} 
                          className="p-2 text-blue-500 hover:text-blue-600"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteMember(member.id)} 
                          className="p-2 text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Add New Team Member</h3>
                <button 
                  onClick={() => { 
                    setShowAddModal(false); 
                    setNewMember({ 
                      name:'', 
                      role:'', 
                      image:'', 
                      imageFile:null, 
                      bio:'', 
                      linkedin:'', 
                      facebook:'', 
                      instagram:'', 
                      order:0, 
                      is_active:true 
                    }); 
                    setImagePreview(''); 
                  }} 
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={newMember.name} 
                      onChange={(e)=>setNewMember({...newMember, name: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="John Doe" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      value={newMember.role} 
                      onChange={(e)=>setNewMember({...newMember, role: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="CEO" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea 
                    value={newMember.bio} 
                    onChange={(e)=>setNewMember({...newMember, bio: e.target.value})} 
                    rows="3" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Brief description..." 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={newMember.image} 
                      onChange={(e)=>setNewMember({...newMember, image: e.target.value})} 
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Image URL (optional)" 
                    />
                    <label className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Upload
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleNewImageSelect} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                  {(imagePreview || newMember.image) && (
                    <img 
                      src={imagePreview || newMember.image} 
                      alt="Preview" 
                      className="mt-2 w-32 h-32 object-cover rounded-lg" 
                    />
                  )}
                  {newMember.imageFile && (
                    <p className="text-sm text-green-600 mt-1">
                      Selected: {newMember.imageFile.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Linkedin className="inline w-4 h-4 mr-1" /> LinkedIn
                    </label>
                    <input 
                      type="url" 
                      value={newMember.linkedin} 
                      onChange={(e)=>setNewMember({...newMember, linkedin: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="LinkedIn URL" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Facebook className="inline w-4 h-4 mr-1" /> Facebook
                    </label>
                    <input 
                      type="url" 
                      value={newMember.facebook} 
                      onChange={(e)=>setNewMember({...newMember, facebook: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Facebook URL" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Instagram className="inline w-4 h-4 mr-1" /> Instagram
                    </label>
                    <input 
                      type="url" 
                      value={newMember.instagram} 
                      onChange={(e)=>setNewMember({...newMember, instagram: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Instagram URL" 
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    checked={newMember.is_active} 
                    onChange={(e)=>setNewMember({...newMember, is_active: e.target.checked})} 
                    className="w-4 h-4" 
                    id="active-new"
                  />
                  <label htmlFor="active-new" className="text-sm font-medium text-gray-700">
                    Active (visible on website)
                  </label>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <button 
                    onClick={() => { 
                      setShowAddModal(false); 
                      setNewMember({ 
                        name:'', 
                        role:'', 
                        image:'', 
                        imageFile:null, 
                        bio:'', 
                        linkedin:'', 
                        facebook:'', 
                        instagram:'', 
                        order:0, 
                        is_active:true 
                      }); 
                      setImagePreview(''); 
                    }} 
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddMember} 
                    disabled={!newMember.name || !newMember.role} 
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Team Member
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

export default OurTeamAdmin;