import twilio from 'twilio';

const { VoiceResponse } = twilio.twiml;

export function buildVoicemailTwiML(baseUrl: string): string {
  const twiml = new VoiceResponse();

  twiml.say(
    { voice: 'Polly.Joanna', language: 'en-US' },
    "Hi, you've reached Willow. We're unavailable right now. " +
      'Please leave a message after the beep and we will get back to you shortly.'
  );

  twiml.record({
    action: `${baseUrl}/recording`,
    method: 'POST',
    maxLength: 120,
    playBeep: true,
    transcribe: false,
  });

  // Fallback if caller hangs up without recording
  twiml.say({ voice: 'Polly.Joanna' }, 'We did not receive a recording. Goodbye.');

  return twiml.toString();
}

export function buildRecordingAckTwiML(): string {
  const twiml = new VoiceResponse();
  twiml.say({ voice: 'Polly.Joanna' }, 'Thank you. Your message has been saved. Goodbye.');
  twiml.hangup();
  return twiml.toString();
}
