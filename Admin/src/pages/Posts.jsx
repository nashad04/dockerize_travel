import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BackendUrl } from "../BackendUrl";

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [formData, setFormData] = useState({
    post_title: '',
    post_excerpt: '',
    post_content: '',
    post_image: null,
    post_author: 'Travel Team',
    post_category: 'Travel'
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  // Category choices from backend model
  const CATEGORY_CHOICES = [
    'Travel Guide',
    'Culture',
    'Adventure',
    'Beaches',
    'Food & Cuisine',
    'Wildlife',
    'Travel'
  ];

  // Fetch posts on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  // Helper to construct absolute image URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    if (imageUrl.startsWith('/')) return `${BackendUrl}${imageUrl}`;
    return `${BackendUrl}/${imageUrl}`;
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let response;
      try {
        response = await axios.get(`${BackendUrl}/posts/`);
      } catch (err) {
        response = await axios.get(`${BackendUrl}/api/posts/`);
      }
      
      console.log('Fetched posts:', response.data);
      setPosts(response.data);
    } catch (err) {
      setError('Failed to fetch posts. Please check the connection.');
      console.error('Error fetching posts:', err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        post_image: file
      }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('post_title', formData.post_title);
      formDataToSend.append('post_excerpt', formData.post_excerpt || '');
      formDataToSend.append('post_content', formData.post_content);
      formDataToSend.append('post_author', formData.post_author);
      formDataToSend.append('post_category', formData.post_category);
      
      // Only append image if it exists and we're creating new or updating with new image
      if (formData.post_image instanceof File) {
        formDataToSend.append('post_image', formData.post_image);
      }

      let response;
      if (editingId) {
        // Update existing post
        try {
          response = await axios.put(
            `${BackendUrl}/posts/${editingId}/update/`, 
            formDataToSend,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
        } catch (err) {
          response = await axios.put(
            `${BackendUrl}/api/posts/${editingId}/update/`, 
            formDataToSend,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
        }
        setSuccessMessage('Post updated successfully!');
      } else {
        // Create new post
        try {
          response = await axios.post(
            `${BackendUrl}/posts/create/`, 
            formDataToSend,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
        } catch (err) {
          response = await axios.post(
            `${BackendUrl}/api/posts/create/`, 
            formDataToSend,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
        }
        setSuccessMessage('Post created successfully!');
      }

      console.log('Save response:', response.data);

      // Reset form
      setFormData({
        post_title: '',
        post_excerpt: '',
        post_content: '',
        post_image: null,
        post_author: 'Travel Team',
        post_category: 'Travel'
      });
      setEditingId(null);
      setImagePreview(null);
      
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
      
      // Fetch updated posts
      await fetchPosts();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
      
    } catch (err) {
      console.error('Error saving post:', err);
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.detail || 
                          (editingId ? 'Failed to update post' : 'Failed to create post');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (post) => {
    setFormData({
      post_title: post.post_title,
      post_excerpt: post.post_excerpt || '',
      post_content: post.post_content,
      post_author: post.post_author || 'Travel Team',
      post_category: post.post_category || 'Travel',
      post_image: null // Don't load existing image to form
    });
    setEditingId(post.id);
    setImagePreview(null);
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        setLoading(true);
        setError(null);
        
        try {
          await axios.delete(`${BackendUrl}/posts/${postId}/delete/`);
        } catch (err) {
          await axios.delete(`${BackendUrl}/api/posts/${postId}/delete/`);
        }
        
        setSuccessMessage('Post deleted successfully!');
        await fetchPosts();
        
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError('Failed to delete post');
        console.error('Error deleting post:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      post_title: '',
      post_excerpt: '',
      post_content: '',
      post_image: null,
      post_author: 'Travel Team',
      post_category: 'Travel'
    });
    setImagePreview(null);
    setError(null);
  };

  // Auto-generate excerpt from content
  const handleContentChange = (e) => {
    const content = e.target.value;
    setFormData(prev => ({
      ...prev,
      post_content: content,
      // Auto-generate excerpt if it's empty
      post_excerpt: prev.post_excerpt || (content.length > 150 ? content.substring(0, 150) + '...' : content)
    }));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Blog Post Management</h1>
      
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
          </svg>
          {successMessage}
        </div>
      )}
      
      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
          </svg>
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700">
            {editingId ? 'Edit Post' : 'Create New Post'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-gray-500 hover:text-gray-700"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Post Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="post_title"
              value={formData.post_title}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter post title..."
              required
            />
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Author <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="post_author"
              value={formData.post_author}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter author name..."
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="post_category"
              value={formData.post_category}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {CATEGORY_CHOICES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Excerpt */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Excerpt
              <span className="text-gray-500 text-xs ml-2">(Auto-generated if left empty)</span>
            </label>
            <textarea
              name="post_excerpt"
              value={formData.post_excerpt}
              onChange={handleInputChange}
              rows="2"
              maxLength="300"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Short description of the post..."
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.post_excerpt.length}/300 characters
            </p>
          </div>

          {/* Content */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <textarea
              name="post_content"
              value={formData.post_content}
              onChange={handleContentChange}
              rows="8"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write your post content here..."
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.post_content.length} characters
            </p>
          </div>

          {/* Image */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Featured Image {!editingId && <span className="text-red-500">*</span>}
            </label>
            <input
              type="file"
              name="post_image"
              onChange={handleImageChange}
              accept="image/*"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required={!editingId}
            />
            <p className="text-sm text-gray-500 mt-1">
              Maximum file size: 5MB. Supported formats: JPG, PNG, GIF
            </p>
            
            {/* Image Preview */}
            {imagePreview && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="w-48 h-48 object-cover rounded-md border border-gray-300"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              editingId ? 'Update Post' : 'Create Post'
            )}
          </button>
        </div>
      </form>

      {/* Display existing posts */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Published Posts ({posts.length})
        </h2>
        
        {loading && !posts.length ? (
          <div className="text-center py-8">
            <svg className="animate-spin h-10 w-10 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-2 text-gray-600">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            <p className="text-gray-600">No posts yet. Create your first post above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                {/* Image */}
                {post.post_image && (
                  <div className="h-48 bg-gray-200">
                    <img 
                      src={getImageUrl(post.post_image)}
                      alt={post.post_title} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                      }}
                    />
                  </div>
                )}
                
                {/* Content */}
                <div className="p-4">
                  {/* Category Badge */}
                  <span className="inline-block px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full mb-2">
                    {post.post_category || 'Travel'}
                  </span>
                  
                  <h3 className="text-xl font-semibold mb-2 text-gray-800 line-clamp-2">
                    {post.post_title}
                  </h3>
                  
                  {/* Author */}
                  <p className="text-sm text-gray-600 mb-2">
                    By {post.post_author || 'Travel Team'}
                  </p>
                  
                  {/* Excerpt */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.post_excerpt || post.post_content.substring(0, 150) + '...'}
                  </p>
                  
                  {/* Date */}
                  <p className="text-sm text-gray-500 mb-3">
                    {new Date(post.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  
                  {/* Actions */}
                  <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(post)}
                      className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 transition-colors"
                      title="Edit Post"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="bg-red-500 text-white p-2 rounded-md hover:bg-red-600 transition-colors"
                      title="Delete Post"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Posts;