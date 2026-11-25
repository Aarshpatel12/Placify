import React, { useEffect, useState } from 'react';
import { fetchForumPosts } from '../services/mockApi';
import type { ForumPost } from '../types';
import { MessageSquare, ArrowUp, Star } from 'lucide-react';
import { Button } from '../components/Button';
import { motion } from 'framer-motion';

const PostCard = React.memo(({ post }: { post: ForumPost }) => {
  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.4 } }
      }}
      whileHover={{ scale: 1.01 }}
      className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-neon-purple/50 transition-colors flex gap-4 shadow-lg"
    >
      <div className="flex flex-col items-center gap-1 text-gray-400">
        <motion.button whileHover={{ scale: 1.2, color: '#66FCF1' }} className="transition-colors"><ArrowUp className="w-5 h-5" /></motion.button>
        <span className="font-bold text-sm text-white">{post.upvotes}</span>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          {post.tags.map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-neon-purple/10 text-neon-purple border border-neon-purple/20">
              {tag}
            </span>
          ))}
          <span className="text-xs text-gray-500 ml-auto">{post.timestamp}</span>
        </div>
        <h3 className="text-lg font-bold text-white mb-2">{post.title}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{post.content}</p>
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="text-white font-medium">{post.authorName}</span>
            <span className="bg-neon-cyan/10 text-neon-cyan text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-neon-cyan/30 flex items-center gap-1 shadow-sm">
              <Star className="w-3 h-3" /> {post.authorTitle}
            </span>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <MessageSquare className="w-4 h-4" />
            <span>{post.replies} Replies</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default function Hub() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchForumPosts().then(data => {
      setPosts(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) return <div className="flex-1 flex items-center justify-center text-neon-purple animate-pulse">Loading Discussions...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 text-center md:text-left"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Mentorship & Discussion Hub</h1>
          <p className="text-gray-400">Connect with verified seniors and alumni.</p>
        </div>
        <Button neonColor="purple">New Discussion</Button>
      </motion.div>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
        }}
        className="flex flex-col gap-4"
      >
        {posts.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
      </motion.div>
    </div>
  );
}
