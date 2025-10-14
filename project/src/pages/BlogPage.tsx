import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, User, Clock, Tag, ArrowRight } from 'lucide-react';
import { BackendUrl } from '../BackendUrl';

// Type for backend response
type PostAPI = {
  id: number;
  post_title: string;
  post_excerpt: string;
  post_content: string;
  post_image: string;
  post_author: string;
  post_category: string;
  created_at: string;
  updated_at: string;
};

// Type for frontend display
type BlogPost = {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
};

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPost, setSelectedPost] = useState<number | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Helper to make image URLs absolute
  const toAbsoluteUrl = (url: string) => {
    if (!url) return 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
    if (url.startsWith('http')) return url;
    return `${BackendUrl}${url}`;
  };

  // Helper to calculate read time from content
  const calculateReadTime = (content: string): string => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  // Fetch blog posts from backend
  useEffect(() => {
    const fetchBlogPosts = async () => {
      try {
        setLoading(true);
        let response;
        
        // Try different URL patterns
        try {
          response = await fetch(`${BackendUrl}/posts/`, {
            headers: { Accept: 'application/json' }
          });
          if (!response.ok) throw new Error('First URL failed');
        } catch {
          try {
            response = await fetch(`${BackendUrl}/api/posts/`, {
              headers: { Accept: 'application/json' }
            });
          } catch (fetchError) {
            console.error('Both URLs failed:', fetchError);
            throw new Error('Failed to fetch from both URLs');
          }
        }

        if (!response || !response.ok) {
          throw new Error(`HTTP ${response?.status || 'unknown'}`);
        }
        
        const data: PostAPI[] = await response.json();
        console.log('Fetched blog posts:', data);
        
        // Transform backend data to frontend format
        const transformedPosts: BlogPost[] = data.map((post) => ({
          id: post.id,
          title: post.post_title,
          excerpt: post.post_excerpt || post.post_content.substring(0, 150) + '...',
          content: post.post_content,
          image: toAbsoluteUrl(post.post_image),
          author: post.post_author || 'Travel Team',
          date: post.created_at,
          readTime: calculateReadTime(post.post_content),
          category: post.post_category || 'Travel'
        }));

        setBlogPosts(transformedPosts);
        setError('');
      } catch (err) {
        console.error('Failed to fetch blog posts:', err);
        setError('Failed to load blog posts. Please try again later.');
        setBlogPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPosts();
  }, []);

  // Get single post details (optional - if you want fresh data)
  const fetchSinglePost = async (postId: number) => {
    try {
      let response;
      try {
        response = await fetch(`${BackendUrl}/posts/${postId}/`);
      } catch {
        response = await fetch(`${BackendUrl}/api/posts/${postId}/`);
      }
      
      if (response.ok) {
        const data: PostAPI = await response.json();
        const transformedPost: BlogPost = {
          id: data.id,
          title: data.post_title,
          excerpt: data.post_excerpt || data.post_content.substring(0, 150) + '...',
          content: data.post_content,
          image: toAbsoluteUrl(data.post_image),
          author: data.post_author || 'Travel Team',
          date: data.created_at,
          readTime: calculateReadTime(data.post_content),
          category: data.post_category || 'Travel'
        };
        // Update the specific post in the list
        setBlogPosts(prev => 
          prev.map(post => post.id === postId ? transformedPost : post)
        );
        return transformedPost;
      }
    } catch (error) {
      console.error('Failed to fetch single post:', error);
    }
    return null;
  };

  // Get unique categories including 'All'
  const categories = ['All', ...Array.from(new Set(blogPosts.map(post => post.category)))];

  const filteredPosts = selectedCategory === 'All'
    ? blogPosts
    : blogPosts.filter(post => post.category === selectedCategory);

  const selectedBlogPost = selectedPost ? blogPosts.find(post => post.id === selectedPost) : null;

  const handleBookNow = () => {
    navigate('/');
    setTimeout(() => {
      const packagesSection = document.getElementById('packages');
      packagesSection?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Handle post selection
  const handleSelectPost = async (postId: number) => {
    setSelectedPost(postId);
    // Optional: Fetch fresh data for the selected post
    // await fetchSinglePost(postId);
  };

  if (selectedBlogPost) {
    return (
      <div className="min-h-screen bg-white pt-20">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <button
            onClick={() => setSelectedPost(null)}
            className="text-[#00A6A6] hover:text-[#FF6B35] font-semibold mb-8 transition-colors"
          >
            ← Back to Blog
          </button>

          <img
            src={selectedBlogPost.image}
            alt={selectedBlogPost.title}
            className="w-full h-96 object-cover rounded-3xl shadow-2xl mb-8"
            onError={(e: any) => {
              e.currentTarget.src = 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
            }}
          />

          <div className="glass rounded-3xl p-8 border border-gray-100">
            <div className="flex flex-wrap gap-4 items-center text-[#7A7A7A] mb-6">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {selectedBlogPost.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(selectedBlogPost.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {selectedBlogPost.readTime}
              </span>
              <span className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                {selectedBlogPost.category}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-[#2D2D2D] mb-6">
              {selectedBlogPost.title}
            </h1>

            <div className="prose prose-lg max-w-none">
              {selectedBlogPost.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="text-[#555555] leading-relaxed mb-4">
                  {paragraph.trim()}
                </p>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-gray-200 text-center">
              <h3 className="text-2xl font-bold text-[#2D2D2D] mb-4">
                Ready to Experience This?
              </h3>
              <p className="text-[#555555] mb-6">
                Book your Sri Lankan adventure today and create your own unforgettable stories!
              </p>
              <button
                onClick={handleBookNow}
                className="bg-gradient-to-r from-[#FF6B35] to-[#FFD166] hover:from-[#FFD166] hover:to-[#FF6B35] text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-[#2D2D2D] mb-4">Loading...</h1>
            <p className="text-xl text-[#555555]">Fetching latest blog posts</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="text-5xl font-bold text-[#2D2D2D] mb-4">
            Travel Stories & Guides
          </h1>
          <p className="text-xl text-[#555555] max-w-2xl mx-auto">
            Explore insider tips, destination guides, and inspiring stories from Sri Lanka
          </p>
          {error && <p className="text-red-600 mt-2">{error}</p>}
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-[#00A6A6] text-white shadow-lg scale-105'
                  : 'glass text-[#555555] hover:bg-[#FFD166] hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post, index) => (
              <article
                key={post.id}
                className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => handleSelectPost(post.id)}
              >
                <div className="relative overflow-hidden h-64">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e: any) => {
                      e.currentTarget.src = 'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800';
                    }}
                  />
                  <div className="absolute top-4 right-4 bg-[#FF6B35] text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                    {post.category}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-4 text-sm text-[#7A7A7A] mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(post.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-[#2D2D2D] mb-3 group-hover:text-[#00A6A6] transition-colors">
                    {post.title}
                  </h2>

                  <p className="text-[#555555] mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-[#7A7A7A]">
                      <User className="w-4 h-4" />
                      <span className="text-sm">{post.author}</span>
                    </div>
                    <button className="flex items-center gap-2 text-[#00A6A6] font-semibold group-hover:gap-3 transition-all">
                      Read More
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              <p className="text-[#555555]">No blog posts found for this category.</p>
            </div>
          )}
        </div>

        <div className="glass rounded-3xl p-12 text-center border border-gray-100 animate-slide-up">
          <h2 className="text-3xl font-bold text-[#2D2D2D] mb-4">
            Inspired to Travel?
          </h2>
          <p className="text-xl text-[#555555] mb-8 max-w-2xl mx-auto">
            Transform your travel dreams into reality. Browse our curated tour packages
            and start planning your Sri Lankan adventure today!
          </p>
          <button
            onClick={handleBookNow}
            className="bg-gradient-to-r from-[#00A6A6] to-[#06D6A0] hover:from-[#06D6A0] hover:to-[#00A6A6] text-white px-12 py-4 rounded-full text-lg font-bold transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            View Tour Packages
          </button>
        </div>
      </div>
    </div>
  );
}