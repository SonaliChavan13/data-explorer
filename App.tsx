import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { Post, User, ApiError } from './types';
import PostList from './components/PostList';
import PostDetail from './components/PostDetail';
import FilterBar from './components/FilterBar';
import Loading from './components/Loading';
import ErrorState from './components/ErrorState';
import { Users, LayoutGrid, FileText } from 'lucide-react';

const App: React.FC = () => {
  // Data State
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // UI State
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [filterUserId, setFilterUserId] = useState<number | null>(null);

  // Initial Data Fetch
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        // Fetch both resources in parallel for efficiency
        const [fetchedPosts, fetchedUsers] = await Promise.all([
          api.getPosts(),
          api.getUsers()
        ]);
        setPosts(fetchedPosts);
        setUsers(fetchedUsers);
      } catch (err: any) {
        setError({ message: err.message || 'Failed to load initial data' });
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, []);

  // Filter Logic
  const filteredPosts = filterUserId 
    ? posts.filter(p => p.userId === filterUserId)
    : posts;

  // Render Logic
  const handleRetry = () => window.location.reload();

  if (error) {
    return <ErrorState message={error.message} onRetry={handleRetry} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setSelectedPostId(null)}>
            <div className="bg-blue-600 p-2 rounded-lg">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Data Explorer</h1>
          </div>
          {selectedPostId && (
            <button 
              onClick={() => setSelectedPostId(null)}
              className="text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
            >
              &larr; Back to Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <Loading />
        ) : selectedPostId ? (
          <PostDetail 
            postId={selectedPostId} 
            users={users}
            onBack={() => setSelectedPostId(null)} 
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Posts</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Showing {filteredPosts.length} results
                  {filterUserId && ` for user ${users.find(u => u.id === filterUserId)?.name}`}
                </p>
              </div>
              
              <FilterBar 
                users={users} 
                selectedUserId={filterUserId} 
                onSelectUser={setFilterUserId} 
              />
            </div>

            <PostList 
              posts={filteredPosts} 
              users={users} 
              onPostClick={setSelectedPostId} 
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-400">
          <p>Built with React, TypeScript & Tailwind. Data provided by JSONPlaceholder.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
