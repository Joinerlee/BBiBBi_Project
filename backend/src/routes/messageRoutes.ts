import express from 'express';
import {
  sendMessage,
  getMessages,
  markAsRead,
  deleteMessage
} from '../controllers/messageController';

const router = express.Router();

router.post('/send', sendMessage);
router.get('/:pagerId', getMessages);
router.patch('/:messageId/read', markAsRead);
router.delete('/:messageId', deleteMessage);

export default router;
