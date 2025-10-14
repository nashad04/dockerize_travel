import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send, Loader, AlertCircle, CheckCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000/api';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success', 'error', or null

  // Icon mapping
  const iconMap = {
    Mail: Mail,
    Phone: Phone,
    MessageCircle: MessageCircle,
    MapPin: MapPin
  };

  // Gradient mapping - Tailwind requires full class names to be present
  const gradientMap = {
    'from-blue-500 to-blue-600': 'from-blue-500 to-blue-600',
    'from-green-500 to-green-600': 'from-green-500 to-green-600',
    'from-purple-500 to-purple-600': 'from-purple-500 to-purple-600',
    'from-orange-500 to-orange-600': 'from-orange-500 to-orange-600',
    'from-red-500 to-red-600': 'from-red-500 to-red-600',
    'from-pink-500 to-pink-600': 'from-pink-500 to-pink-600',
    'from-[#00A6A6] to-[#06D6A0]': 'from-[#00A6A6] to-[#06D6A0]',
    'from-[#FF6B35] to-[#FFD166]': 'from-[#FF6B35] to-[#FFD166]',
    'from-[#06D6A0] to-[#26547C]': 'from-[#06D6A0] to-[#26547C]',
    'from-[#FFD166] to-[#FF6B35]': 'from-[#FFD166] to-[#FF6B35]',
  };

  // Get gradient class with fallback
  const getGradientClass = (gradient) => {
    return gradientMap[gradient] || 'from-[#00A6A6] to-[#06D6A0]';
  };

  // Fetch contacts on component mount
  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/contact-admin/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response');
      }

      const result = await response.json();
      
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

  // Handle form submission - POST to API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch(`${API_BASE_URL}/contact-messages/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Success
        setSubmitStatus('success');
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: ''
        });

        // Auto-hide success message after 5 seconds
        setTimeout(() => {
          setSubmitStatus(null);
        }, 5000);
      } else {
        // API returned error
        setSubmitStatus('error');
        console.error('Submission error:', result);
      }
    } catch (error) {
      // Network error
      setSubmitStatus('error');
      console.error('Network error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <section id="contact" className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 animate-slide-up">
          <h2 className="text-5xl font-bold text-[#2D2D2D] mb-4">
            Contact Us
          </h2>
          <p className="text-xl text-[#555555]">
            Let's start planning your dream Sri Lankan adventure
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="animate-slide-up">
            <div className="glass rounded-3xl p-8 mb-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-[#2D2D2D] mb-6">
                Get In Touch
              </h3>

              {/* Loading State */}
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-8 h-8 animate-spin text-[#00A6A6]" />
                  <span className="ml-3 text-[#555555]">Loading contacts...</span>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Error loading contacts</p>
                      <p className="text-sm mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Dynamic Contact List */}
              {!loading && !error && (
                <div className="space-y-6">
                  {contacts.length > 0 ? (
                    contacts.map((contact) => {
                      const IconComponent = iconMap[contact.icon] || Mail;
                      const gradientClass = getGradientClass(contact.gradient);
                      
                      return (
                        <div key={contact.id} className="flex items-start gap-4">
                          <div 
                            className={`bg-gradient-to-br ${gradientClass} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg`}
                          >
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className="font-bold text-[#2D2D2D] mb-1">
                              {contact.title}
                            </h4>
                            <p className="text-[#555555]">{contact.primary}</p>
                            {contact.secondary && (
                              <p className="text-[#555555]">{contact.secondary}</p>
                            )}
                            {contact.description && (
                              <p className="text-[#7A7A7A] text-sm mt-1">
                                {contact.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-[#555555] text-center py-8">
                      No contact information available.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Google Map */}
            <div className="rounded-3xl overflow-hidden shadow-lg animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d253682.6205088083!2d79.69541687109372!3d6.927078599999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a7003%3A0x320b2e4d32d3838d!2sColombo%2C%20Sri%20Lanka!5e0!3m2!1sen!2sus!4v1647095885956!5m2!1sen!2sus"
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                className="w-full"
                title="Office Location"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-[#2D2D2D] mb-6">
                Send Us a Message
              </h3>

              {/* Success Message */}
              {submitStatus === 'success' && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-green-800 mb-1">Message Sent Successfully!</h4>
                      <p className="text-green-700 text-sm">
                        Thank you for contacting us. We'll get back to you soon!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {submitStatus === 'error' && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-red-800 mb-1">Failed to Send Message</h4>
                      <p className="text-red-700 text-sm">
                        Something went wrong. Please try again or contact us directly.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-[#2D2D2D] font-semibold mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/20 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-[#2D2D2D] font-semibold mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/20 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-[#2D2D2D] font-semibold mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/20 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div>
                  <label className="block text-[#2D2D2D] font-semibold mb-2">
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/20 outline-none transition-all resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="Tell us about your travel plans..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#00A6A6] hover:bg-[#FF6B35] text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <footer className="mt-20 pt-8 border-t border-gray-200 text-center">
        <p className="text-[#555555]">
          © 2024 Sri Lanka Tours. All rights reserved. | Designed with passion for travelers
        </p>
      </footer>
    </section>
  );
}
