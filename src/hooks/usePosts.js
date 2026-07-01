import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

export function usePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(nickname, avatar_url), post_likes(id, user_id)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPostById = async (id) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(nickname, avatar_url), post_likes(id, user_id)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    } catch {
      return null;
    }
  };

  const uploadImage = async (file, bucket, userId) => {
    try {
      const ext = file.name.split('.').pop();
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (error) return null;
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    } catch {
      return null;
    }
  };

  const createPost = async ({ title, content, imageFile, userId }) => {
    let image_url = null;
    if (imageFile) {
      image_url = await uploadImage(imageFile, 'post-images', userId);
    }
    const { error } = await supabase.from('posts').insert({ title, content, image_url, user_id: userId });
    if (error) throw error;
  };

  const updatePost = async ({ id, title, content, imageFile, userId, existingImageUrl }) => {
    let image_url = existingImageUrl;
    if (imageFile) {
      image_url = await uploadImage(imageFile, 'post-images', userId);
    }
    const { error } = await supabase
      .from('posts')
      .update({ title, content, image_url, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  };

  const deletePost = async (id) => {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;
  };

  return { posts, loading, error, fetchPosts, fetchPostById, createPost, updatePost, deletePost };
}
