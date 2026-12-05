import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Docker Compose — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Compose file starting the café and a database on a shared network',
  fallback: {
    image: '/scenes/docker-docker-compose.svg',
    alt: 'A compose.yaml file on your computer lists two services, cafe and db. Compose has started both on one network, cafe-compose_default. The café reaches the database by its name, db, on port 5432. Each service has its own named volume, cafe-data and db-data, and host port 8000 leads into the café.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, your computer, with a yellow sheet standing on the left: a compose.yaml file.',
  },
  steps: {
    'why-compose': {
      camera: { position: [-2.5, 4, 7], target: [-2.5, 0.8, 0] },
      highlight: ['file'],
      keyTerm: 'Docker Compose',
      description:
        'Close-up of the yellow compose.yaml sheet on your computer. Nothing is running yet: one file will describe the whole app.',
    },
    'write-compose-file': {
      camera: { position: [-0.5, 5, 8.5], target: [0, 0.6, 0] },
      highlight: ['file', 'cafe', 'db'],
      keyTerm: 'Service',
      description:
        'See-through outlines of two containers, the pink café and the orange database, show the two services the file describes. They are planned, not running yet.',
    },
    'compose-up': {
      camera: { position: [0.5, 5.5, 9], target: [0.8, 0.6, 0] },
      highlight: ['cafe', 'db', 'health'],
      keyTerm: 'docker compose up',
      description:
        'Both containers are now solid, standing on a purple network pad. Each has a teal volume behind it. A yellow plug, host port 8000, leads into the café, and a small teal light on the database shows it is healthy.',
    },
    'shared-network': {
      camera: { position: [1, 4, 6.5], target: [1, 0.7, 0] },
      highlight: ['network', 'dns-link'],
      keyTerm: 'Default network',
      description:
        'A purple line joins the café to the database across the network pad, cafe-compose_default: the café found the database by its service name, db.',
    },
    'logs-and-config': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.5, 0.6, 0.5] },
      highlight: ['file', 'logs'],
      keyTerm: 'docker compose logs',
      description:
        'Orange strips stack up in front of the compose.yaml sheet: the logs both services have printed. The sheet itself is lit, because docker compose config reads it back with every value filled in.',
    },
    'change-and-update': {
      camera: { position: [0.5, 4.5, 7.5], target: [0.5, 0.7, 0] },
      highlight: ['file', 'cafe'],
      keyTerm: 'Recreate',
      description:
        'The compose.yaml sheet and the café container are lit: the file changed, so Compose replaced only the café. The database container is untouched and still running.',
    },
    'down-and-volumes': {
      camera: { position: [0.5, 5.5, 8.5], target: [0.8, 0.4, -0.5] },
      highlight: ['cafe-volume', 'db-volume'],
      keyTerm: 'docker compose down',
      description:
        'The containers, the network pad and the port plug are gone. Only the two teal volumes are left, lit up: docker compose down keeps them. Adding --volumes would remove them too.',
    },
  },
  hotspots: [
    {
      id: 'compose-file',
      label: 'compose.yaml',
      explanation:
        'The Compose file. It lists every service with its image, ports, volumes, settings and health check, so one command can start the whole app.',
      position: [-3.8, 2.2, 0],
    },
    {
      id: 'default-network',
      label: 'cafe-compose_default',
      explanation:
        'The network Compose creates for the project, named project_default. Every service joins it, so the café reaches the database at the name db.',
      position: [1, 0.5, 1.3],
    },
    {
      id: 'named-volumes',
      label: 'Named volumes',
      explanation:
        'cafe-data and db-data, listed under volumes: in the file. Compose names them cafe-compose_cafe-data and cafe-compose_db-data. docker compose down keeps them; down --volumes deletes them.',
      position: [1, 0.7, -1.9],
    },
  ],
});
