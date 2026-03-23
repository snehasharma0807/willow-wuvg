import { Router, Request, Response } from 'express';
import { buildVoicemailTwiML } from '../services/twiml';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /voice
 * Twilio calls this webhook when an inbound call arrives.
 * Returns TwiML that greets the caller and records a voicemail.
 */
router.post('/', (req: Request, res: Response) => {
  const callSid = req.body?.CallSid ?? 'unknown';
  const from = req.body?.From ?? 'unknown';
  logger.info(`Inbound call — CallSid: ${callSid}, From: ${from}`);

  const baseUrl = process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
  const twiml = buildVoicemailTwiML(baseUrl);

  res.type('text/xml').status(200).send(twiml);
});

export default router;
