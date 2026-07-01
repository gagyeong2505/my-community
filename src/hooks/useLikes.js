import { supabase } from '../lib/supabaseClient';

export function useLikes() {
  const toggleLike = async (postId, userId, isLiked) => {
    if (isLiked) {
      const { error } = await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('post_likes')
        .insert({ post_id: postId, user_id: userId });
      if (error) throw error;
    }
  };

  return { toggleLike };
}
