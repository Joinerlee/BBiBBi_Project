import { Request, Response } from 'express';
import { Message } from '../models/Message';
import Joi from 'joi';

// Validation schema
const sendMessageSchema = Joi.object({
  pagerId: Joi.string().required().max(50),
  senderName: Joi.string().required().max(20),
  content: Joi.string().required().max(200),
  messageType: Joi.string().valid('text', 'numeric').default('text')
});

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = sendMessageSchema.validate(req.body);

    if (error) {
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    const message = new Message(value);
    await message.save();

    res.status(201).json({
      success: true,
      message: message
    });
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to send message'
    });
  }
};

export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const { pagerId } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = parseInt(req.query.skip as string) || 0;

    const messages = await Message.find({ pagerId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Message.countDocuments({ pagerId });

    res.json({
      success: true,
      messages,
      total,
      hasMore: total > skip + messages.length
    });
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { messageId } = req.params;

    const message = await Message.findByIdAndUpdate(
      messageId,
      { isRead: true },
      { new: true }
    );

    if (!message) {
      res.status(404).json({
        success: false,
        error: 'Message not found'
      });
      return;
    }

    res.json({
      success: true,
      message
    });
  } catch (err) {
    console.error('Error marking message as read:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to mark message as read'
    });
  }
};

export const deleteMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { messageId } = req.params;

    const message = await Message.findByIdAndDelete(messageId);

    if (!message) {
      res.status(404).json({
        success: false,
        error: 'Message not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to delete message'
    });
  }
};
