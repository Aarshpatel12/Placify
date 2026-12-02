import React, { useEffect, useState, useCallback } from 'react';
import { fetchForumPosts, apiCreateForumPost, apiUpvoteForumPost, apiReplyForumPost } from '../services/api';
import { useStore } from '../store/useStore';
import type { ForumPost } from '../types';
import { MessageSquare, ArrowUp, Star, Send } from 'lucide-react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { motion } from 'framer-motion';

export default function Hub() {
  const { user, setAuthModalOpen } = useStore();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('Interview Experience, India Ranklist');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchForumPosts();
      setPosts(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleUpvote = async (postId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const updated = await apiUpvoteForumPost(postId);
    setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const created = await apiCreateForumPost({
      title,
      content,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean)
    });
    setPosts((prev) => [created, ...prev]);
    setTitle('');
    setContent('');
    setNewOpen(false);
  };

  const handleReply = async (postId: string) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const text = replyTexts[postId] || '';
    if (!text.trim()) return;
    const updated = await apiReplyForumPost(postId, text);
    setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
    setReplyTexts((prev) => ({ ...prev, [postId]: '' }));
  };

  if (isLoading) {
    return <div className="flex-1 flex items-center justify-center text-neon-purple animate-pulse">Loading Discussions...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 text-center md:text-left"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Mentorship & Discussion Hub</h1>
          <p className="text-gray-400">Connect with verified Indian students, seniors, and hiring HRs.</p>
        </div>
        <Button neonColor="purple" onClick={() => (user ? setNewOpen(true) : setAuthModalOpen(true))}>
          New Discussion
        </Button>
      </motion.div>

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-dark-surface border border-dark-border rounded-xl p-5 hover:border-neon-purple/50 transition-colors flex gap-4 shadow-lg">
            <div className="flex flex-col items-center gap-1 text-gray-400">
              <button onClick={() => handleUpvote(post.id)} className="hover:text-neon-cyan transition-colors">
                <ArrowUp className="w-5 h-5" />
              </button>
              <span className="font-bold text-sm text-white">{post.upvotes}</span>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-neon-purple/10 text-neon-purple border border-neon-purple/20">
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-gray-500 ml-auto">{post.timestamp}</span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2">{post.title}</h3>
              <p className="text-gray-300 text-sm mb-4">{post.content}</p>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-medium">{post.authorName}</span>
                  <span className="bg-neon-cyan/10 text-neon-cyan text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-neon-cyan/30 flex items-center gap-1">
                    <Star className="w-3 h-3" /> {post.authorTitle}
                  </span>
                </div>
                <button
                  onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                  className="flex items-center gap-1 text-gray-400 hover:text-neon-cyan"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.replies} Replies</span>
                </button>
              </div>

              {expandedPost === post.id && (
                <div className="mt-4 pt-4 border-t border-dark-border space-y-3">
                  {(post.repliesList || []).map((rep) => (
                    <div key={rep.id} className="bg-dark-bg p-3 rounded-lg border border-dark-border text-sm">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                        <span className="text-neon-cyan font-bold">{rep.authorName}</span>
                        <span>{rep.timestamp}</span>
                      </div>
                      <p className="text-gray-300">{rep.content}</p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a helpful reply..."
                      value={replyTexts[post.id] || ''}
                      onChange={(e) => setReplyTexts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      className="flex-1 bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-purple"
                    />
                    <Button variant="primary" neonColor="purple" onClick={() => handleReply(post.id)} className="px-4 py-2 text-xs">
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={newOpen} onClose={() => setNewOpen(false)} title="Start a Discussion">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Discussion Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white"
          />
          <textarea
            rows={4}
            required
            placeholder="Share your interview loop, hiring update, or question..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white"
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg py-2.5 px-3 text-white"
          />
          <Button type="submit" variant="primary" neonColor="purple" className="w-full py-2.5">
            Publish Post
          </Button>
        </form>
      </Modal>
    </div>
  );
}
