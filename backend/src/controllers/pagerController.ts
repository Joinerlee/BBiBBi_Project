import { Request, Response } from 'express';
import { Pager } from '../models/Pager';
import Joi from 'joi';
import { nanoid } from 'nanoid';

const createPagerSchema = Joi.object({
  pagerName: Joi.string().required().max(30),
  theme: Joi.string().valid('classic', 'green', 'amber', 'blue').default('classic')
});

export const createPager = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = createPagerSchema.validate(req.body);

    if (error) {
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    // Generate unique pager ID
    const pagerId = nanoid(10);

    const pager = new Pager({
      pagerId,
      ...value
    });

    await pager.save();

    res.status(201).json({
      success: true,
      pager
    });
  } catch (err) {
    console.error('Error creating pager:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to create pager'
    });
  }
};

export const getPager = async (req: Request, res: Response): Promise<void> => {
  try {
    const { pagerId } = req.params;

    const pager = await Pager.findOne({ pagerId });

    if (!pager) {
      res.status(404).json({
        success: false,
        error: 'Pager not found'
      });
      return;
    }

    // Update last active time
    pager.lastActiveAt = new Date();
    await pager.save();

    res.json({
      success: true,
      pager
    });
  } catch (err) {
    console.error('Error fetching pager:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch pager'
    });
  }
};

export const updatePager = async (req: Request, res: Response): Promise<void> => {
  try {
    const { pagerId } = req.params;
    const { pagerName, theme } = req.body;

    const pager = await Pager.findOneAndUpdate(
      { pagerId },
      { pagerName, theme, lastActiveAt: new Date() },
      { new: true }
    );

    if (!pager) {
      res.status(404).json({
        success: false,
        error: 'Pager not found'
      });
      return;
    }

    res.json({
      success: true,
      pager
    });
  } catch (err) {
    console.error('Error updating pager:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to update pager'
    });
  }
};
