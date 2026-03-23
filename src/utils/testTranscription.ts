/**
 * Manual test script for transcribe().
 * Run with: npx ts-node --transpile-only src/utils/testTranscription.ts
 *
 * Requires DEEPGRAM_API_KEY to be set in .env.
 * Downloads a public WAV, transcribes it, then cleans up.
 */
import 'dotenv/config';
import fs from 'fs';
import { downloadAudio } from '../services/audio';
import { transcribe } from '../services/transcription';

// Deepgram's own sample WAV — always reachable if the API is
const TEST_URL = 'https://dpgr.am/spacewalk.wav';

type TestResult = { name: string; passed: boolean; detail: string };
const results: TestResult[] = [];

function check(name: string, passed: boolean, detail: string): void {
  results.push({ name, passed, detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}: ${detail}`);
}

async function testHappyPath(): Promise<void> {
  const filePath = await downloadAudio(TEST_URL);

  // 1. File downloaded successfully
  check('File exists before transcription', fs.existsSync(filePath), filePath);

  // 2. transcribe() returns a string
  const transcript = await transcribe(filePath);
  check('Return type is string', typeof transcript === 'string', `typeof = ${typeof transcript}`);

  // 3. Transcript is non-empty (real audio has speech)
  check('Transcript is non-empty', transcript.length > 0, `"${transcript.slice(0, 80)}..."`);

  // 4. Logs transcript length (checked visually via [INFO] output above)
  check('No crash on valid file', true, 'completed without exception');

  fs.unlinkSync(filePath);
  check('Temp file cleaned up', !fs.existsSync(filePath), filePath);
}

async function testInvalidFile(): Promise<void> {
  let threw = false;
  try {
    await transcribe('/tmp/does_not_exist_abc123.wav');
  } catch (err) {
    threw = true;
    check(
      'Throws on missing file',
      (err as Error).message.includes('not found'),
      (err as Error).message,
    );
  }
  if (!threw) check('Throws on missing file', false, 'no error thrown');
}

async function testEmptyFile(): Promise<void> {
  const emptyPath = '/tmp/empty_test.wav';
  fs.writeFileSync(emptyPath, '');
  let threw = false;
  try {
    await transcribe(emptyPath);
  } catch (err) {
    threw = true;
    check(
      'Throws on empty file',
      (err as Error).message.includes('empty'),
      (err as Error).message,
    );
  }
  if (!threw) check('Throws on empty file', false, 'no error thrown');
  fs.unlinkSync(emptyPath);
}

async function testMissingApiKey(): Promise<void> {
  const saved = process.env.DEEPGRAM_API_KEY;
  process.env.DEEPGRAM_API_KEY = '';

  // Write a dummy file so file-validation passes
  const dummyPath = '/tmp/dummy_test.wav';
  fs.writeFileSync(dummyPath, 'not-real-audio');

  let threw = false;
  try {
    await transcribe(dummyPath);
  } catch (err) {
    threw = true;
    check(
      'Throws on missing API key',
      (err as Error).message.includes('DEEPGRAM_API_KEY'),
      (err as Error).message,
    );
  }
  if (!threw) check('Throws on missing API key', false, 'no error thrown');

  fs.unlinkSync(dummyPath);
  process.env.DEEPGRAM_API_KEY = saved;
}

async function run(): Promise<void> {
  console.log('--- transcription tests ---\n');

  await testMissingApiKey();
  await testInvalidFile();
  await testEmptyFile();
  await testHappyPath();

  const passed = results.filter((r) => r.passed).length;
  console.log(`\n${passed}/${results.length} tests passed`);

  if (passed < results.length) process.exit(1);
}

run().catch((err) => {
  console.error('Unhandled error:', err.message);
  process.exit(1);
});
