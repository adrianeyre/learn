import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Automating Café Jobs — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'cron, a clock beside the café’s folder, starts the nightly script from the home folder with a short PATH; the fixed script moves to its own folder, sets a longer PATH, writes a log and holds a lock, and a systemd timer stands by as the alternative',
  fallback: {
    image: '/scenes/bash-scripting-automating-cafe-jobs.svg',
    alt: 'Three panels. First, "By hand": in the café’s folder, scripts/nightly.sh writes the report, backs up the menus and finishes. Second, "Under cron": a clock set to 30 23 * * * starts the same script in the home folder with PATH=/usr/bin:/bin, a short grey bar; it fails with "scripts/check.sh: No such file or directory" in pink, and nobody sees it. Third, "Fixed": the script does cd to its own folder and sets a long PATH bar, everything goes into logs/nightly.log, a purple padlock from flock -n 9 turns a second run away, and a small teal systemd timer with Persistent=true stands to the side.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
    description:
      'Two grey platforms stand on the floor: on the right, the café’s folder with its scripts; on the left, the home folder. A yellow clock stands between them.',
  },
  steps: {
    'nightly-jobs': {
      camera: { position: [1.5, 4, 8], target: [2, 0.8, 0] },
      highlight: ['script', 'outputs'],
      keyTerm: 'Nightly jobs',
      description:
        'On the café’s folder, the nightly script runs by hand. Three teal blocks appear beside it, one for each job: the check, the sales report and the menu backup.',
    },
    'crontab-syntax': {
      camera: { position: [0, 4, 7.5], target: [0, 1.4, 0] },
      highlight: ['clock', 'fields'],
      keyTerm: 'Crontab',
      description:
        'Five orange blocks float above the clock: the five time fields of a crontab line, minute, hour, day of the month, month and day of the week. Set to 30 23 * * *, the clock will start the job at 23:30 every night.',
    },
    'cron-environment': {
      camera: { position: [-1, 4, 8], target: [-1.6, 0.8, 0] },
      highlight: ['home', 'short-path', 'failed'],
      keyTerm: 'Tiny environment',
      description:
        'cron starts the job on the home folder platform, not the café’s, with a short grey PATH bar of just /usr/bin and /bin. A pink block shows the run failing, and nothing reaches the café’s folder.',
    },
    'fix-for-cron': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['bridge', 'long-path'],
      keyTerm: 'cd and PATH',
      description:
        'A bridge now joins the home folder to the café’s folder: the script’s cd to the folder above its own. Its PATH bar grows longer, listing every folder its tools live in, so shellcheck and bats are found.',
    },
    'log-and-lock': {
      camera: { position: [2, 4, 7.5], target: [2.2, 1, 0] },
      highlight: ['log', 'lock'],
      keyTerm: 'Log and lock',
      description:
        'A stack of thin slabs grows beside the script: logs/nightly.log, one entry per run. A purple lock sits on the script, and a second run waits outside in pink, turned away by flock -n.',
    },
    'real-cron-run': {
      camera: { position: [0, 4.5, 9], target: [0.6, 1, 0] },
      highlight: ['clock', 'log'],
      keyTerm: 'A real run',
      description:
        'The clock ticks over a minute and starts the job for real. It crosses from the home folder to the café’s folder, the three jobs turn teal, and a new entry lands on the log.',
    },
    'systemd-timers': {
      camera: { position: [-0.5, 4, 8], target: [-0.4, 1, 1] },
      highlight: ['timer'],
      keyTerm: 'systemd timer',
      description:
        'A teal timer stands beside the clock: a systemd timer and its service. It catches up on runs missed while the computer was off, keeps logs in the system journal and can wait for other services first.',
    },
  },
  hotspots: [
    {
      id: 'clock',
      label: 'cron',
      explanation:
        'Starts each job at the times in your crontab: five fields (minute, hour, day of the month, month, day of the week), then the command.',
      position: [0, 1.2, 0],
    },
    {
      id: 'home-folder',
      label: 'Home folder',
      explanation:
        'Where cron starts every job, with PATH=/usr/bin:/bin and /bin/sh. Relative paths and tools in other folders aren’t found from here.',
      position: [-2.4, 0.4, 0],
    },
    {
      id: 'cafe-folder',
      label: 'The café’s folder',
      explanation:
        'Where scripts/nightly.sh lives. The fixed script moves here with cd "$(dirname "$0")/..", logs to logs/nightly.log and locks logs/nightly.lock.',
      position: [2.4, 0.4, 0],
    },
  ],
});
