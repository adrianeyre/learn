import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Rate Limits & Abuse — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'A flood of login attempts from a script fills the café’s login door, until a token bucket beside the door runs dry and further attempts are turned back with 429',
  fallback: {
    image: '/scenes/secure-coding-rate-limits-and-abuse.svg',
    alt: 'Two panels. First, "No limit": a script on the left sends a long stream of login attempts, labelled 123456, password, qwerty, letmein, coffee and sunshine1, into the café’s login door. Five are marked 401 and the last is marked 200, and a key labelled "Sam’s password" goes back to the script. Second, "Token bucket": beside the login door stands a see-through bucket that held 5 tokens and is now empty. Five attempts have each taken a token and got 401; the sixth, sunshine1, is turned back at a barrier with a tag reading "429, Retry-After: 60". A note under the bucket reads "1 token drips back every 12 seconds". Below, three smaller buckets are labelled sam@, priya@ and one IP address, to show that each key has its own bucket.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.8, 0] },
    description:
      'On the right is the café’s login door, a purple block. A lane runs to it from the left, where a slate-grey script with a pink top sits ready to send requests. There is no limit yet.',
  },
  steps: {
    'allowed-but-too-often': {
      camera: { position: [-1, 5, 10], target: [-1, 0.6, 0] },
      highlight: ['requests'],
      keyTerm: 'Abuse',
      description:
        'A long line of small pink login attempts fills the lane between the script and the door. Each one on its own is allowed; together they are a flood.',
    },
    'exploit-unlimited-logins': {
      camera: { position: [0, 6, 11], target: [0, 0.8, 0] },
      highlight: ['requests', 'key'],
      keyTerm: 'Brute force',
      description:
        'The attempts pour into the door one after another and nothing stops them. A yellow key, Sam’s password, has come back down the lane and sits beside the script.',
    },
    'what-a-rate-limit-is': {
      camera: { position: [1, 4, 8], target: [1.5, 0.8, 0] },
      highlight: ['barrier', 'tag'],
      keyTerm: '429 + Retry-After',
      description:
        'An orange barrier rises across the lane in front of the door. One attempt waits in front of it with an orange tag, 429, and a small yellow timer beside it: Retry-After.',
    },
    'the-token-bucket': {
      camera: { position: [2, 4, 7], target: [1.8, 0.8, -1.8] },
      highlight: ['bucket', 'tokens'],
      keyTerm: 'Token bucket',
      description:
        'A see-through teal bucket stands beside the door, holding a stack of five yellow tokens. Each attempt must take a token to pass the barrier; tokens drip back in slowly.',
    },
    'test-then-fix': {
      camera: { position: [0, 4, 8], target: [0.5, 0.6, 1.5] },
      highlight: ['robot'],
      keyTerm: 'Red, then green',
      description:
        'A small yellow test robot stands by the barrier, sending wrong passwords to check the sixth try is turned back.',
    },
    'replay-the-attack': {
      camera: { position: [0, 6, 11], target: [0, 0.8, 0] },
      highlight: ['bucket', 'tag', 'requests'],
      keyTerm: '429',
      description:
        'The script tries again. Five attempts have passed the barrier and the bucket beside the door is empty. The sixth waits at the barrier with its orange 429 tag, and no key comes back.',
    },
    'per-user-or-per-ip': {
      camera: { position: [-1, 8, 10], target: [0, 0.5, 0] },
      highlight: ['bucket', 'more-buckets', 'botnet'],
      keyTerm: 'Per user or per IP',
      description:
        'More buckets appear in a row beside the first, one for each key: another email, and an IP address. On the left, several more grey computers join the script, each one a different IP address.',
    },
  },
  hotspots: [],
});
