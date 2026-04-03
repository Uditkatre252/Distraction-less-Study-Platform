import express from 'express';
import mongoose from 'mongoose';
import Note from '../models/Note.js';

const router = express.Router();

// Get note by videoId
router.get('/:videoId', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ videoId: req.params.videoId, content: '', _id: null });
    }
    const note = await Note.findOne({ videoId: req.params.videoId });
    res.json(note || { videoId: req.params.videoId, content: '' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// Save/update note
router.post('/:videoId', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, note: req.body });
    }
    const { content, videoTitle } = req.body;
    const note = await Note.findOneAndUpdate(
      { videoId: req.params.videoId },
      { content, videoTitle, updatedAt: Date.now() },
      { new: true, upsert: true }
    );
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save note' });
  }
});

// Delete note
router.delete('/:videoId', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true });
    }
    await Note.deleteOne({ videoId: req.params.videoId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
