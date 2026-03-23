import axios from 'axios';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { logger } from '../utils/logger';

/**
 * Downloads audio from a Twilio RecordingUrl and saves it to /tmp.
 * Appends .wav — Twilio recordings are WAV by default.
 * Returns the absolute path of the saved file.
 */
export async function downloadAudio(url: string): Promise<string> {
  const filename = `recording_${crypto.randomUUID()}.wav`;
  const filePath = path.join('/tmp', filename);

  logger.info(`Downloading audio — URL: ${url}`);

  const response = await axios.get<NodeJS.ReadableStream>(url, {
    responseType: 'stream',
    timeout: 30_000,
  });

  await new Promise<void>((resolve, reject) => {
    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);
    writer.on('finish', resolve);
    writer.on('error', reject);
  });

  const { size } = fs.statSync(filePath);
  logger.info(`Audio saved — path: ${filePath}, size: ${size} bytes`);

  return filePath;
}
