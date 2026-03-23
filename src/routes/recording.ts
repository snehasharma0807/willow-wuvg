import { Router, Request, Response } from 'express';
import { buildRecordingAckTwiML } from '../services/twiml';
import { saveRecording } from '../services/recordingStore';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /recording
 * Twilio calls this webhook after a recording completes.
 * Relevant body fields: CallSid, From, RecordingUrl, RecordingDuration.
 */
router.post('/', (req: Request, res: Response) => {
  const { CallSid, From, RecordingUrl, RecordingDuration } = req.body ?? {};

  logger.info(`Recording received — From: ${From}, URL: ${RecordingUrl}`);

  saveRecording({
    callSid: CallSid ?? '',
    from: From ?? '',
    recordingUrl: RecordingUrl ?? '',
    recordingDuration: RecordingDuration ?? '0',
    recordedAt: new Date().toISOString(),
  });

  const twiml = buildRecordingAckTwiML();
  res.type('text/xml').status(200).send(twiml);
});

export default router;
