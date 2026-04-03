import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const searchVideos = (query, pageToken = '') =>
  api.get('/videos/search', { params: { q: query, pageToken } });

export const getRelatedVideos = (videoId) =>
  api.get(`/videos/related/${videoId}`);

export const getVideoDetails = (videoId) =>
  api.get(`/videos/details/${videoId}`);

export const getNote = (videoId) =>
  api.get(`/notes/${videoId}`);

export const saveNote = (videoId, content, videoTitle) =>
  api.post(`/notes/${videoId}`, { content, videoTitle });

export const askChat = (question, videoTitle, videoDescription, conversationHistory) =>
  api.post('/chat/ask', { question, videoTitle, videoDescription, conversationHistory });

// Mock data for demo when API key not set
export const getMockVideos = (query) => {
  const topics = [
    { id: 'dQw4w9WgXcQ', title: `${query} - Complete Tutorial`, channel: 'StudyHub', views: '2.3M' },
    { id: 'jNQXAC9IVRw', title: `${query} Explained Simply`, channel: 'LearnFast', views: '1.1M' },
    { id: 'MV0UCOJcMF4', title: `Master ${query} in 30 Minutes`, channel: 'EduPro', views: '890K' },
    { id: 'YykjpeuMNEk', title: `${query} for Beginners`, channel: 'TechLearn', views: '650K' },
    { id: '0JUN9aDxVmI', title: `${query} Advanced Concepts`, channel: 'DeepDive', views: '430K' },
    { id: 'rfscVS0vtbw', title: `${query} Best Practices`, channel: 'ProStudy', views: '320K' },
    { id: 'v2jmGVALsRo', title: `${query} Project Tutorial`, channel: 'BuildIt', views: '215K' },
    { id: 'SqcY0GlETPk', title: `${query} Interview Prep`, channel: 'CareerBoost', views: '178K' },
  ];

  return topics.map((t, i) => ({
    id: t.id,
    title: t.title,
    description: `Learn everything about ${query} in this comprehensive video. Perfect for students and professionals.`,
    thumbnail: `https://img.youtube.com/vi/${t.id}/mqdefault.jpg`,
    channelTitle: t.channel,
    publishedAt: new Date(Date.now() - i * 86400000 * 7).toISOString()
  }));
};
