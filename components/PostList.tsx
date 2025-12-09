import React from 'react';
import { Post, User } from '../types';
import { User as UserIcon, MessageSquare } from 'lucide-react';

interface PostListProps {
  posts: Post[];
  users: User[];
  onPostClick: (id: number) => void;
}

const PostList: React.FC<PostListProps> = ({ posts, users, onPostClick }) => {
  if (posts.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
        <p className="text-gray-500">No posts found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((post) => {
        const author = users.find((u) => u.id === post.userId);
        return (
          <article 
            key={post.id}
            onClick={() => onPostClick(post.id)}
            className="group bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer flex flex-col h-full"
          >
            <div className="flex-grow">
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-2 mb-3 capitalize">
                {post.title}
              </h3>
              <p className="text-gray-600 text-sm line-clamp-3 mb-4 leading-relaxed">
                {post.body}
              </p>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <UserIcon className="w-3 h-3" />
                <span className="font-medium truncate max-w-[120px]">
                  {author ? author.name : 'Unknown Author'}
                </span>
              </div>
              <span className="inline-flex items-center text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                Read more
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default PostList;
