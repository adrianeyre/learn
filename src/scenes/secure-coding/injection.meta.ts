import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Injection — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title:
    'A search term slipping out of its quotes and becoming part of the SQL command, then a parameterised query keeping it boxed in',
  fallback: {
    image: '/scenes/secure-coding-injection.svg',
    alt: 'Two panels. First, "Pasted in": a SQL command drawn as a row of purple blocks reading SELECT … LIKE, with two orange quote posts where the search words should sit. A long pink block, the search words "zzz\' UNION SELECT … FROM accounts --", starts between the posts but runs straight past the closing quote into the command. An arrow from the database’s yellow accounts table carries three rows labelled with emails and password hashes out to the attacker. Second, "Parameterised": the same command ends with a "?" slot, and the same pink search words sit inside a closed, see-through teal box beside it, labelled "parameter". The accounts table stays shut, and the answer reads "items: []".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description:
      'A row of purple blocks lies across the floor: the SQL command the café sends to its database, a grey block on the right. Near the end of the row, two orange posts stand like quote marks, with a small teal block, the word latte, between them. Beside the database sits a yellow block: the accounts table.',
  },
  steps: {
    'code-and-data': {
      camera: { position: [0, 4, 7], target: [0, 0.4, 0] },
      highlight: ['open-quote', 'close-quote', 'data'],
      keyTerm: 'Code and data',
      description:
        'The camera moves in on the two orange quote posts. The purple blocks are code the developer wrote. Only the small teal block between the posts is data, the search word. The posts are all that keeps it in its place.',
    },
    'exploit-the-search': {
      camera: { position: [2, 6, 9], target: [1.5, 0.4, 0.5] },
      highlight: ['attack', 'accounts', 'leak'],
      keyTerm: 'SQL injection',
      description:
        'The teal word is replaced by a long pink block, the attacker’s search words. It starts between the quote posts but runs straight past the closing one and into the command, so the database reads it as code. The yellow accounts table lifts, and three small yellow blocks, the accounts’ emails and password hashes, slide out to the left towards the attacker.',
    },
    'parameterised-queries': {
      camera: { position: [0, 5, 8], target: [0, 0.5, 0] },
      highlight: ['parameter-box', 'attack'],
      keyTerm: 'Parameterised query',
      description:
        'The quote posts sink away and a see-through teal box closes around the pink search words. The command now ends in a slot, the question mark, and the box sits in it. Whatever the words say, they can’t reach out of the box into the command.',
    },
    'test-then-fix': {
      camera: { position: [-2, 4, 8], target: [-1, 0.5, 1] },
      highlight: ['robot'],
      keyTerm: 'Red, then green',
      description:
        'A small yellow test robot stands beside the command, pushing each of the three attacks into the box one after another, and checking every answer is an empty list.',
    },
    'replay-the-attack': {
      camera: { position: [2, 6, 9], target: [1.5, 0.4, 0.5] },
      highlight: ['parameter-box', 'accounts'],
      keyTerm: 'Only data',
      description:
        'The leaked rows are gone and the accounts table sits shut beside the database. The pink search words stay inside their teal box: the database only ever looks for them as text, and finds nothing.',
    },
    'shell-command-injection': {
      camera: { position: [0, 6, 8], target: [0, 0.3, -2.5] },
      highlight: ['shell-args', 'shell-word'],
      keyTerm: 'subprocess',
      description:
        'Behind the SQL command a second row appears: a command for another program, built as separate blocks with gaps between them, one for each argument: grep, -c, the double hyphen, the word, and orders.log. The word sits in its own teal box, with the attacker’s semicolon and second command trapped inside it, so no shell ever runs them.',
    },
    'injection-everywhere': {
      camera: { position: [0, 9, 11], target: [0, 0, -1] },
      highlight: ['parameter-box', 'shell-word'],
      keyTerm: 'Keep data separate',
      description:
        'The camera pulls back to show both rows, the SQL command and the shell command, each with the client’s text held in its own teal box. One idea protects both: send data separately from code.',
    },
  },
  hotspots: [],
});
