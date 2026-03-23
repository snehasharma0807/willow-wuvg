/**
 * Manual test script for downloadAudio.
 * Run with: npx ts-node --transpile-only src/utils/testAudioDownload.ts
 *
 * Uses a public WAV file so no Twilio credentials are needed.
 */
import fs from 'fs';
import { downloadAudio } from '../services/audio';

const TEST_URL =
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

async function run(): Promise<void> {
  console.log('--- downloadAudio test ---');

  const filePath = await downloadAudio(TEST_URL);

  // 1. File exists
  const exists = fs.existsSync(filePath);
  console.log(`[${exists ? 'PASS' : 'FAIL'}] File exists: ${filePath}`);

  // 2. File size > 0
  const { size } = fs.statSync(filePath);
  console.log(`[${size > 0 ? 'PASS' : 'FAIL'}] File size: ${size} bytes`);

  // 3. Filename is unique (contains a UUID)
  const uuidPattern = /recording_[0-9a-f-]{36}\.wav$/;
  const uniqueName = uuidPattern.test(filePath);
  console.log(`[${uniqueName ? 'PASS' : 'FAIL'}] Unique filename: ${filePath.split('/').pop()}`);

  // Cleanup
  fs.unlinkSync(filePath);
  console.log('Temp file removed.');
}

run().catch((err) => {
  console.error('FAIL', err.message);
  process.exit(1);
});
