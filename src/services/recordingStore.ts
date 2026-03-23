export interface RecordingEntry {
  callSid: string;
  from: string;
  recordingUrl: string;
  recordingDuration: string;
  recordedAt: string;
}

// In-memory store — replace with DB later
const recordings: RecordingEntry[] = [];

export function saveRecording(entry: RecordingEntry): void {
  recordings.push(entry);
}

export function getRecordings(): RecordingEntry[] {
  return recordings;
}
