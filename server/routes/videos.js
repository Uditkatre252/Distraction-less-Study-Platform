import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();
const YT_API = 'https://www.googleapis.com/youtube/v3';
const KEY = process.env.YOUTUBE_API_KEY;

// Search videos
router.get('/search', async (req, res) => {
  try {
    const { q, pageToken } = req.query;
    if (!q) return res.status(400).json({ error: 'Query required' });
    if (!KEY || KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
      return res.status(503).json({ error: 'YouTube API key not configured', mock: true });
    }

    const response = await axios.get(`${YT_API}/search`, {
      params: {
        part: 'snippet',
        q,
        type: 'video',
        maxResults: 12,
        pageToken: pageToken || '',
        key: KEY
      }
    });

    const videos = response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium?.url,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt
    }));

    res.json({
      videos,
      nextPageToken: response.data.nextPageToken,
      totalResults: response.data.pageInfo?.totalResults
    });
  } catch (err) {
    console.error('YouTube search error:', err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data?.error?.message || 'Search failed' });
  }
});

// Get related videos
router.get('/related/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    if (!KEY || KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
      return res.status(503).json({ error: 'YouTube API key not configured', mock: true });
    }

    const response = await axios.get(`${YT_API}/search`, {
      params: {
        part: 'snippet',
        relatedToVideoId: videoId,
        type: 'video',
        maxResults: 10,
        key: KEY
      }
    });

    const videos = response.data.items
      .filter(item => item.id?.videoId)
      .map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.default?.url,
        channelTitle: item.snippet.channelTitle
      }));

    res.json({ videos });
  } catch (err) {
    res.status(500).json({ error: 'Related videos fetch failed' });
  }
});

// Get video details
router.get('/details/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    if (!KEY || KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
      return res.status(503).json({ error: 'YouTube API key not configured', mock: true });
    }

    const response = await axios.get(`${YT_API}/videos`, {
      params: {
        part: 'snippet,statistics,contentDetails',
        id: videoId,
        key: KEY
      }
    });

    if (!response.data.items?.length) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const v = response.data.items[0];
    res.json({
      id: v.id,
      title: v.snippet.title,
      description: v.snippet.description,
      channelTitle: v.snippet.channelTitle,
      publishedAt: v.snippet.publishedAt,
      viewCount: v.statistics?.viewCount,
      likeCount: v.statistics?.likeCount,
      duration: v.contentDetails?.duration
    });
  } catch (err) {
    res.status(500).json({ error: 'Video details fetch failed' });
  }
});

export default router;
