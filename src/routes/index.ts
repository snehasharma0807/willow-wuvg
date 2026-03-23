import { Router } from 'express';
import healthRouter from './health';
import voiceRouter from './voice';
import recordingRouter from './recording';

const router = Router();

router.use('/health', healthRouter);
router.use('/voice', voiceRouter);
router.use('/recording', recordingRouter);

export default router;
