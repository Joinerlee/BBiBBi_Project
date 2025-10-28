import express from 'express';
import {
  createPager,
  getPager,
  updatePager
} from '../controllers/pagerController';

const router = express.Router();

router.post('/', createPager);
router.get('/:pagerId', getPager);
router.put('/:pagerId', updatePager);

export default router;
