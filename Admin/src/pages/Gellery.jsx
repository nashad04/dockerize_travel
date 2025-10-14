import React, { useState, useEffect } from 'react';
import './Gallery.css';
import { BackendUrl } from "../BackendUrl";

function Gallery() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [photoDetails, setPhotoDetails] = useState([]);
  const [uploading, setUploading] = useState(false);

  const categories = ['Nature', 'Culture', 'Adventure', 'Beaches'];

  // Fetch existing gallery photos from backend
  useEffect(() => {
    fetchGalleryPhotos();
  }, []);

  const fetchGalleryPhotos = async () => {
    try {
      const response = await fetch(`${BackendUrl}/api/gallery/photos/`);
      if (response.ok) {
        const data = await response.json();
        setGalleryPhotos(data);
      }
    } catch (error) {
      console.error('Error fetching photos:', error);
      setGalleryPhotos([]);
    }
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const newPreviews = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    
    const newDetails = files.map((file) => ({
      title: file.name.split('.')[0], // Use filename as default title
      category: 'Nature'
    }));
    
    setSelectedFiles(prev => [...prev, ...files]);
    setPreviews(prev => [...prev, ...newPreviews]);
    setPhotoDetails(prev => [...prev, ...newDetails]);
  };

  const updatePhotoDetail = (index, field, value) => {
    setPhotoDetails(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleAddPhotos = async () => {
    if (selectedFiles.length === 0) return;
    
    setUploading(true);
    let successCount = 0;
    let failedCount = 0;
    
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const formData = new FormData();
        formData.append('image', selectedFiles[i]);
        formData.append('title', photoDetails[i]?.title || `Photo ${Date.now()}`);
        formData.append('category', photoDetails[i]?.category || 'Nature');

        try {
          const response = await fetch(`${BackendUrl}/api/gallery/photos/create/`, {
            method: 'POST',
            body: formData,
            // Don't set Content-Type header - let browser set it with boundary for FormData
          });

          if (response.ok) {
            successCount++;
            console.log(`Photo ${i + 1} uploaded successfully`);
          } else {
            failedCount++;
            const errorData = await response.json();
            console.error(`Failed to upload photo ${i + 1}:`, errorData);
          }
        } catch (error) {
          failedCount++;
          console.error(`Error uploading photo ${i + 1}:`, error);
        }
      }

      if (successCount > 0) {
        alert(`Successfully uploaded ${successCount} photo(s)${failedCount > 0 ? `, ${failedCount} failed` : ''}`);
        
        // Clear successful uploads
        setSelectedFiles([]);
        setPreviews([]);
        setPhotoDetails([]);
        
        // Refresh gallery
        await fetchGalleryPhotos();
      } else {
        alert('Failed to upload all photos. Please try again.');
      }
    } catch (error) {
      console.error('Error during upload:', error);
      alert('An error occurred while uploading photos.');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    // Clean up preview URL to prevent memory leaks
    URL.revokeObjectURL(previews[index].preview);
    
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
    setPhotoDetails(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteGalleryPhoto = async (id) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;
    
    try {
      const response = await fetch(`${BackendUrl}/api/gallery/photos/${id}/delete/`, {
        method: 'DELETE',
      });
      
      if (response.ok || response.status === 204) {
        setGalleryPhotos(prev => prev.filter(photo => photo.id !== id));
        alert('Photo deleted successfully!');
      } else {
        alert('Failed to delete photo.');
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
      alert('Failed to delete photo.');
    }
  };

  // Clean up preview URLs when component unmounts
  useEffect(() => {
    return () => {
      previews.forEach(preview => URL.revokeObjectURL(preview.preview));
    };
  }, [previews]);

  return (
    <div className="gallery-container">
      <h2>Gallery Management</h2>
      
      <div className="upload-section">
        <label className="file-input-label">
          <input 
            type="file" 
            multiple 
            onChange={handleFileSelect}
            accept="image/*"
            className="file-input"
            disabled={uploading}
          />
          <span className="file-input-button">
            {uploading ? 'Uploading...' : 'Choose Photos'}
          </span>
        </label>
      </div>

      {previews.length > 0 && (
        <div className="preview-section">
          <h3>Selected Photos ({selectedFiles.length}):</h3>
          <div className="preview-grid">
            {previews.map((preview, index) => (
              <div key={index} className="preview-card">
                <div className="preview-item">
                  <img src={preview.preview} alt={`Preview ${index}`} />
                  <button 
                    className="remove-button"
                    onClick={() => removePhoto(index)}
                    disabled={uploading}
                  >
                    ×
                  </button>
                </div>
                <div className="photo-details">
                  <input
                    type="text"
                    placeholder="Enter title..."
                    value={photoDetails[index]?.title || ''}
                    onChange={(e) => updatePhotoDetail(index, 'title', e.target.value)}
                    className="detail-input"
                    disabled={uploading}
                  />
                  <select
                    value={photoDetails[index]?.category || 'Nature'}
                    onChange={(e) => updatePhotoDetail(index, 'category', e.target.value)}
                    className="detail-select"
                    disabled={uploading}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <button 
            className="upload-button"
            onClick={handleAddPhotos}
            disabled={selectedFiles.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : `Upload ${selectedFiles.length} Photo${selectedFiles.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      )}

      <div className="gallery-section">
        <h3>Current Gallery Photos ({galleryPhotos.length})</h3>
        {galleryPhotos.length === 0 ? (
          <p className="no-photos">No photos in gallery yet. Upload some photos to get started!</p>
        ) : (
          <div className="gallery-grid">
            {galleryPhotos.map((photo) => (
              <div key={photo.id} className="gallery-card">
                <div className="gallery-item">
                  <img 
                    src={photo.image?.startsWith('http') ? photo.image : `${BackendUrl}${photo.image}`} 
                    alt={photo.title || 'Gallery'} 
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                    }}
                  />
                  <button
                    className="delete-button"
                    onClick={() => handleDeleteGalleryPhoto(photo.id)}
                    title="Delete photo"
                  >
                    🗑️
                  </button>
                </div>
                <div className="gallery-info">
                  <h4 title={photo.title}>{photo.title || 'Untitled'}</h4>
                  <span className={`category-badge category-${photo.category?.toLowerCase()}`}>
                    {photo.category || 'Uncategorized'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Gallery;