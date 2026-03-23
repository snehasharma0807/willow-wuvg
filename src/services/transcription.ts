import fs from 'fs';
import { DeepgramClient } from '@deepgram/sdk';
import { logger } from '../utils/logger';

function getClient(): DeepgramClient {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error('DEEPGRAM_API_KEY is not set in environment');
  }
  return new DeepgramClient({ apiKey });
}

/**
 * Transcribes a local WAV or MP3 file using Deepgram nova-2.
 * Returns the transcript as a plain string.
 * Throws if the file is missing, empty, or the API call fails.
 */
export async function transcribe(filePath: string): Promise<string> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Audio file not found: ${filePath}`);
  }

  const stat = fs.statSync(filePath);
  if (stat.size === 0) {
    throw new Error(`Audio file is empty: ${filePath}`);
  }

  logger.info(`Transcribing — file: ${filePath}, size: ${stat.size} bytes`);

  const client = getClient();
  const stream = fs.createReadStream(filePath);

  const result = await client.listen.v1.media.transcribeFile(stream, {
    model: 'nova-2',
    smart_format: true,
    punctuate: true,
  });

  // Narrow union: async callback responses have request_id, not results
  if (!('results' in result)) {
    throw new Error('Deepgram returned an async response — use callback mode for large files');
  }

  const transcript = result.results.channels[0]?.alternatives?.[0]?.transcript ?? '';

  if (!transcript) {
    logger.warn('Deepgram returned an empty transcript');
  }

  logger.info(`Transcript length: ${transcript.length} characters`);

  return transcript;
}
