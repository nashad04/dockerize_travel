import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { BackendUrl } from "../Backendurl";

const Front = () => {
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);
  const updateFileInputRef = useRef(null);

  // Build image URL for local backend (Django media/static)
  const getImageUrl = (img) => {
    if (!img) return "/placeholder.svg";

    if (typeof img === "string") {
      const cleanPath = img.startsWith("/") ? img.substring(1) : img;

      if (cleanPath.startsWith("media/") || cleanPath.startsWith("static/")) {
        return `${BackendUrl}/${cleanPath}`;
      }

      if (img.startsWith("http://") || img.startsWith("https://")) {
        return img;
      }

      // Handle relative paths
      return `${BackendUrl}/${cleanPath}`;
    }

    if (img instanceof File) {
      return URL.createObjectURL(img);
    }

    if (typeof img === "object" && img !== null && img.url) {
      return `${BackendUrl}/${img.url}`;
    }

    return "/placeholder.svg";
  };

  // Notify other components about logo change with more robust mechanism
  const notifyLogoChange = () => {
    console.log("Notifying logo change...");
    
    // Method 1: Custom event
    window.dispatchEvent(new Event('logoUpdated'));
    
    // Method 2: LocalStorage with timestamp
    const updateData = {
      timestamp: Date.now(),
      action: 'logo_updated'
    };
    localStorage.setItem('logoUpdate', JSON.stringify(updateData));
    
    // Method 3: Broadcast Channel API (works across tabs)
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('logo_channel');
      channel.postMessage({ type: 'logo_updated' });
      channel.close();
    }
    
    // Method 4: Force refresh after a short delay (fallback)
    setTimeout(() => {
      // This will ensure the navbar refetches
      window.location.reload();
    }, 1500);
  };

  // Fetch existing company logo
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await axios.get(`${BackendUrl}/api/front/`);
        console.log("Fetch logo response:", response.data);

        const items = Array.isArray(response.data) ? response.data : [response.data];
        const withCompanyLogo = items.find((it) => it && it.company_logo);

        if (withCompanyLogo) {
          console.log("Found logo:", withCompanyLogo);
          console.log("Logo image URL:", getImageUrl(withCompanyLogo.company_logo));
        }

        setLogo(withCompanyLogo || null);
      } catch (err) {
        console.error("Error fetching company logo:", err.response || err.message);
        setError("Failed to fetch company logo. Please try again.");
      }
    };
    fetchLogo();
  }, []);

  // Upload company logo
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      setError("No file selected. Please choose an image.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }

    const formData = new FormData();
    formData.append("company_logo", file);

    try {
      const response = await axios.post(
        `${BackendUrl}/api/front/create/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("Upload response:", response.data);
      setLogo(response.data);
      setError("");
      setSuccess("Logo uploaded successfully! Page will refresh...");
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      // Notify about logo change
      notifyLogoChange();
      
    } catch (err) {
      console.error("Error uploading logo:", err.response || err.message);
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.company_logo?.[0] ||
        "Error uploading company logo. Please try again.";
      setError(errorMessage);
    }
  };

  // Update existing company logo
  const handleUpdateLogo = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      setError("No file selected. Please choose an image.");
      return;
    }
    if (!logo) {
      setError("No existing logo to update.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }

    const formData = new FormData();
    formData.append("company_logo", file);

    try {
      setSuccess("Updating logo...");
      
      const response = await axios.put(
        `${BackendUrl}/api/front/${logo.id}/update/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      console.log("Update response:", response.data);
      setLogo(response.data);
      setError("");
      setSuccess("Logo updated successfully! Page will refresh...");
      if (updateFileInputRef.current) updateFileInputRef.current.value = "";
      
      // Notify about logo change
      notifyLogoChange();
      
    } catch (err) {
      console.error("Error updating logo:", err.response || err.message);
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.company_logo?.[0] ||
        "Error updating company logo. Please try again.";
      setError(errorMessage);
      setSuccess("");
    }
  };

  // Delete company logo record
  const handleDeleteLogo = async () => {
    if (!logo) {
      setError("No logo to delete.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete the company logo?")) {
      return;
    }

    try {
      await axios.delete(`${BackendUrl}/api/front/${logo.id}/delete/`);
      setLogo(null);
      setError("");
      setSuccess("Logo deleted successfully! Page will refresh...");
      
      // Notify about logo change
      notifyLogoChange();
      
    } catch (err) {
      console.error("Error deleting logo:", err.response || err.message);
      setError(err.response?.data?.detail || "Error deleting company logo.");
    }
  };

  return (
    <div className="p-6 max-w-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Company Logo Management</h2>

      {/* Success Message */}
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 flex items-center">
          <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
          </svg>
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {!logo ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="text-gray-600 mb-4">No logo uploaded yet</p>
          <label className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg cursor-pointer transition-colors">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload Logo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
              ref={fileInputRef}
            />
          </label>
          <p className="text-xs text-gray-500 mt-2">PNG, JPG up to 5MB</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col items-center">
            <div className="bg-gray-100 rounded-lg p-4 mb-4">
              <img
                key={logo.company_logo} // Force re-render on change
                src={`${getImageUrl(logo.company_logo)}?t=${Date.now()}`} // Cache busting
                alt="Company Logo"
                className="h-32 w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/placeholder.svg";
                }}
              />
            </div>
            
            <div className="flex gap-3 mt-4">
              <label className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg cursor-pointer transition-colors">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Update
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpdateLogo}
                  ref={updateFileInputRef}
                />
              </label>
              <button
                onClick={handleDeleteLogo}
                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Uploaded: {new Date(logo.created_at).toLocaleDateString()}
              </p>
              {logo.updated_at && logo.updated_at !== logo.created_at && (
                <p className="text-sm text-gray-600">
                  Last updated: {new Date(logo.updated_at).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> The logo will automatically update in the navigation bar after changes.
        </p>
      </div>
    </div>
  );
};

export default Front;