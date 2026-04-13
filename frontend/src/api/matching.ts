import client from './client';

export const getCandidates = () => client.get('/matching/candidates/');

export const getPairs = () => client.get('/matching/pairs/');

export const acceptMatch = (username: string) => client.post('/matching/accept/', { username });
