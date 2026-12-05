import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · ConfigMaps & Secrets — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Configuration cards injected into café Pods as environment variables and files',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-configmaps-and-secrets.svg',
    alt: 'A cluster holds two configuration cards: the cafe-config ConfigMap with GREETING and CAFE_NAME, and the cafe-secret Secret with ADMIN_TOKEN, shown with a padlock. Solid arrows from the ConfigMap and dashed arrows from the Secret carry them into two café Pods as environment variables. A dotted arrow carries cafe-config into a third Pod, cafe-files, as two files in the folder /etc/cafe.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, the cluster, waiting for some café Pods and their settings.',
  },
  steps: {
    'settings-outside': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.6, 0] },
      highlight: ['image'],
      keyTerm: 'Configuration',
      description:
        'One pink box, the learn-cafe:1.0 image, sits in the middle of the cluster. It holds the code but no settings, so the same image can run anywhere.',
    },
    'create-config': {
      camera: { position: [-2.5, 5, 7.5], target: [-2.5, 0.8, -1] },
      highlight: ['configmap', 'secret', 'specials', 'wifi'],
      keyTerm: 'ConfigMap',
      description:
        'Upright cards appear at the back of the cluster: a teal ConfigMap card, cafe-config, and a yellow Secret card, cafe-secret. Two smaller cards beside them are the ConfigMap and Secret made from the command line.',
    },
    'env-vars': {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['configmap', 'pod-a', 'pod-b', 'env-a', 'env-b'],
      keyTerm: 'Environment variable',
      description:
        'Two pink café Pods stand at the front. Teal lines run from the cafe-config card into each Pod: its settings arrive as environment variables when the Pod starts.',
    },
    'secret-in-action': {
      camera: { position: [1.5, 5, 7.5], target: [0.5, 0.8, -0.5] },
      highlight: ['secret', 'secret-a', 'secret-b'],
      keyTerm: 'Secret',
      description:
        'Yellow lines run from the cafe-secret card into both café Pods, carrying ADMIN_TOKEN. Only a request that brings the same token may clear the orders.',
    },
    'mount-as-files': {
      camera: { position: [3, 5, 7.5], target: [2.8, 0.8, 0] },
      highlight: ['files-pod', 'files-link'],
      keyTerm: 'ConfigMap volume',
      description:
        'A third, violet Pod, cafe-files, appears on the right. A teal line joins it to the cafe-config card, and two thin teal sheets inside it stand for the files GREETING and CAFE_NAME in /etc/cafe.',
    },
    'change-a-setting': {
      camera: { position: [0.5, 6, 9], target: [0.5, 0.6, 0] },
      highlight: ['configmap', 'files-pod', 'pod-a', 'pod-b'],
      keyTerm: 'Rollout restart',
      description:
        'The cafe-config card turns orange: the greeting has changed. The line to the cafe-files Pod and the file sheets inside it turn orange too, because mounted files follow the ConfigMap by themselves. The lines into the café Pods stay teal: those Pods keep the old greeting until they are restarted.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['image'],
      keyTerm: 'Clean up',
      description:
        'Every Pod, card and line has gone. Only the cluster is left, with the image ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'configmap-card',
      label: 'cafe-config ConfigMap',
      explanation:
        'A ConfigMap holds settings that are not secret, such as GREETING and CAFE_NAME. Pods read them as environment variables or as files.',
      position: [-2.6, 1.6, -1.5],
    },
    {
      id: 'secret-card',
      label: 'cafe-secret Secret',
      explanation:
        'A Secret holds private values such as ADMIN_TOKEN. It is only base64-encoded, not encrypted, so who can read it must be controlled.',
      position: [-0.6, 1.6, -1.5],
    },
    {
      id: 'files-pod',
      label: 'cafe-files Pod',
      explanation:
        'This Pod mounts cafe-config as a volume. Each key becomes a file in /etc/cafe, and the files update by themselves a short while after the ConfigMap changes.',
      position: [3, 1.5, 0.8],
    },
  ],
});
