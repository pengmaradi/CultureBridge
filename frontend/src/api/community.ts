import client from './client';

export const getPosts = (params?: {
    search?: string
    mine?: boolean
    level?: number
}) => {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.mine) query.set('mine', '1');
  if (params?.level !== undefined) query.set('level', String(params.level));
  const qs = query.toString();
  return client.get(`/community/${qs ? '?' + qs : ''}`);
};

export const likePost = (postId: number) => client.post(`/community/${postId}/like/`);

export const addComment = (postId: number, content: string, parentId?: number) =>
  client.post(`/community/${postId}/comments/`, { content, parent_id: parentId });

export const deleteComment = (commentId: number) =>
  client.delete(`/community/comments/${commentId}/`);

export const uploadPhoto = (postId: number, file: File, caption: string) => {
  const form = new FormData();
  form.append('media_type', 'photo');
  form.append('image', file);
  form.append('caption', caption);
  return client.upload(`/community/${postId}/media/`, form);
  // return client.post(`/community/${postId}/media/`, form, {
  //   headers: { 'Content-Type': 'multipart/form-data' },
  // });
};

export const uploadYoutube = (postId: number, url: string, caption: string) =>
  client.post(`/community/${postId}/media/`, {
    media_type: 'youtube', youtube_url: url, caption,
  });

export const deleteMedia = (mediaId: number) =>
  client.delete(`/community/media/${mediaId}/`);

export const reportContent = (data: {
    comment_id?: number
    media_id?: number
    report_type?: string
    description?: string
}) => client.post('/community/report/', data);
