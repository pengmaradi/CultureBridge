import client from './client';

interface RegisterData {
  access: string;
}

interface SocialLoginResponse {
  access: string;
  user: {
    username: string;
    // Add other user fields if needed
  };
}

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
    bio?: string
}) => client.post<RegisterData>('/users/register/', data);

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


export const requestPasswordReset = (email: string) =>
  client.post('/users/password-reset/', { email });

export const confirmPasswordReset = (data: {
    uid: string
    token: string
    password: string
    password2: string
}) => client.post('/users/password-reset/confirm/', data);

export const socialLogin = (provider: string, code: string, redirectUri: string) =>
  client.post<SocialLoginResponse>(`/users/auth/${provider}/`, { code, redirect_uri: redirectUri });


