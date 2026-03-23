import client from './client';

export const register = (data: {
  username: string
  email: string
  password: string
  password2: string
  native_language: string
  learning_language: string
  city?: string
  canton?: string
  interests?: string
  skills?: string
  needs?: string
}) => client.post('/users/register/', data);

export const login = (username: string, password: string) =>
  client.post('/users/login/', { username, password });

export const getProfile = () => client.get('/users/profile/');

export const updateProfile = (data: Partial<{
  bio: string
  city: string
  canton: string
  interests: string
  skills: string
  needs: string
  native_language: string
  learning_language: string
}>) => client.patch('/users/profile/', data);
