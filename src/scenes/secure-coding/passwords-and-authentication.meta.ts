import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Passwords & Authentication — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A password going through a salt and a slow hash into the store, and a login check that never sees the original password',
  fallback: {
    image: '/scenes/secure-coding-passwords-and-authentication.svg',
    alt: 'Two panels. First, "Fast, no salt": the password "sunshine1" goes through a thin gate labelled "MD5" into the store, where Sam’s and Priya’s hashes are the same, "d5c06…" twice, and a pile of guesses labelled "millions a second" pours through the same gate. Second, "Slow, salted": the same password has a random salt added, then goes through a big machine labelled "scrypt" into the store, where Sam’s and Priya’s hashes are now different. Below, a login desk compares a freshly made hash with the stored one; the original password never reaches the store. Two failed logins, one for an unknown email and one with a wrong password, both get the same sign: "The email or password is wrong."',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.5, 0] },
    description:
      'On the left is a pink block, a password. In the middle is a thin orange gate, a hash. On the right is a grey shelf, the café’s store of password hashes, holding three violet blocks: Sam’s, Priya’s and Martin’s.',
  },
  steps: {
    'never-store-passwords': {
      camera: { position: [1, 5, 9], target: [1.5, 0.5, 0] },
      highlight: ['store', 'hash-sam', 'hash-priya'],
      keyTerm: 'Hash',
      description:
        'The password passes through the thin gate and comes out as a violet block on the shelf: only the hash is kept. Sam’s and Priya’s blocks are exactly the same size and shape, because they have the same password and there is no salt.',
    },
    'see-the-weak-hashes': {
      camera: { position: [-2, 5, 9], target: [-1.5, 0.5, 0] },
      highlight: ['guesses', 'gate'],
      keyTerm: 'Fast hash',
      description:
        'A long queue of small pink blocks, an attacker’s guesses, streams through the thin gate one after another. The gate barely slows them: millions of guesses a second, until one comes out matching Sam’s hash.',
    },
    'slow-salted-hashes': {
      camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
      highlight: ['machine', 'salt'],
      keyTerm: 'Salt and slow hash',
      description:
        'The thin gate is replaced by a big, heavy orange machine: scrypt. Above it, a teal shaker adds a pinch of salt to each password before it goes in. The guesses queue up behind it and crawl through. On the shelf, Sam’s and Priya’s blocks are now different heights.',
    },
    'login-that-leaks': {
      camera: { position: [1, 5, 10], target: [1, 0.5, 2.5] },
      highlight: ['sign-unknown', 'sign-wrong'],
      keyTerm: 'Account enumeration',
      description:
        'In front of the store is the login desk. Two failed logins have come back with two different signs: a pink one for an unknown email and an orange one for a wrong password. The difference tells an attacker which emails have accounts.',
    },
    'test-then-fix': {
      camera: { position: [-1, 4, 9], target: [0, 0.5, 2.5] },
      highlight: ['robot'],
      keyTerm: 'Red, then green',
      description:
        'A small yellow test robot stands beside the desk, checking the stored hashes are salted scrypt and that both kinds of failed login get the same answer.',
    },
    'replay-the-attack': {
      camera: { position: [1, 5, 10], target: [1, 0.5, 2.5] },
      highlight: ['sign-unknown', 'sign-wrong', 'check'],
      keyTerm: 'One answer',
      description:
        'The two signs are now the same teal colour and the same height: the email or password is wrong. At the desk, the password a customer types goes through the machine with the stored salt, and only the two hashes are compared. The original password never reaches the store.',
    },
    'sessions-and-tokens': {
      camera: { position: [3, 5, 9], target: [3, 0.5, 2.5] },
      highlight: ['session', 'timer'],
      keyTerm: 'Expiry and logout',
      description:
        'After a good login, the desk hands out a small teal card: a session or token. Beside it stands a yellow timer that runs down, because every session must expire, and logging out takes the card back on the server, not just in the browser.',
    },
    'more-than-a-password': {
      camera: { position: [-3, 5, 9], target: [-3, 0.5, 1] },
      highlight: ['second-factor'],
      keyTerm: 'Second factor',
      description:
        'Next to the password appears a small violet phone: a second factor. A stolen password alone is no longer enough to get in.',
    },
  },
  hotspots: [],
});
