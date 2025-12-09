import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { generatePostInsight } from '../services/geminiService';
import { Post, Comment, User, ApiError } from '../types';
import Loading from './Loading';
import ErrorState from './ErrorState';
import { ArrowLeft, User as UserIcon, Mail, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Actually, we'll avoid extra libs if not needed, but rendering raw text is fine for this demo.

interface PostDetailProps {
  postId: number;
  users: User[];
  onBack: () => void;
}

const PostDetail: React.FC<PostDetailProps> = ({ postId, users, onBack }) => {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  
  // AI Insight State
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true);
        const [fetchedPost, fetchedComments] = await Promise.all([
          api.getPost(postId),
          api.getComments(postId)
        ]);
        setPost(fetchedPost);
        setComments(fetchedComments);
      } catch (err: any) {
        setError({ message: err.message || 'Failed to load details' });
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [postId]);

  const handleGenerateInsight = async () => {
    if (!post) return;
    setLoadingInsight(true);
    const result = await generatePostInsight(post, comments);
    setInsight(result);
    setLoadingInsight(false);
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error.message} onRetry={onBack} />;
  if (!post) return <ErrorState message="Post not found" onRetry={onBack} />;

  const author = users.find(u => u.id === post.userId);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <button 
        onClick={onBack} 
        className="mb-6 flex items-center text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to List
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {author?.name.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{author?.name || 'Unknown'}</p>
              <p className="text-xs text-gray-500">@{author?.username}</p>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-6 capitalize leading-tight">
            {post.title}
          </h1>
          
          <div className="prose max-w-none text-gray-700 leading-relaxed mb-8">
            {post.body}
          </div>

          {/* AI Insight Section */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-blue-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-indigo-900 flex items-center uppercase tracking-wide">
                <Sparkles className="w-4 h-4 mr-2 text-indigo-600" />
                AI Smart Analysis
              </h3>
              {!insight && !loadingInsight && (
                <button 
                  onClick={handleGenerateInsight}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
                >
                  Generate Summary
                </button>
              )}
            </div>
            
            {loadingInsight && (
               <div className="space-y-2 animate-pulse">
                 <div className="h-2 bg-indigo-200 rounded w-3/4"></div>
                 <div className="h-2 bg-indigo-200 rounded w-1/2"></div>
               </div>
            )}

            {insight && (
              <div className="text-sm text-indigo-800 whitespace-pre-line leading-relaxed bg-white/60 p-4 rounded-lg border border-indigo-100/50">
                {insight}
              </div>
            )}
            
            {!insight && !loadingInsight && (
               <p className="text-xs text-indigo-400">
                 Click the button to generate a summary and sentiment analysis of this post and its comments using Gemini AI.
               </p>
            )}
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          Comments 
          <span className="ml-3 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">
            {comments.length}
          </span>
        </h3>
        
        <div className="space-y-4">
          {comments.map(comment => (
            <div key={comment.id} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">{comment.email}</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-800 mb-1 capitalize">
                {comment.name}
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                {comment.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
