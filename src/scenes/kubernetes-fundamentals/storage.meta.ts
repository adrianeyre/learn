import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Storage (Volumes, PVCs) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A PersistentVolumeClaim bound to a PersistentVolume that outlives the café Pods',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-storage.svg',
    alt: 'A cluster with two worker Nodes, learn-worker2 and learn-worker. At the front, the standard StorageClass is joined by a dashed arrow, labelled "makes", to a PersistentVolume on learn-worker2: a 1 GiB ReadWriteOnce disk holding orders.json. The cafe-data PersistentVolumeClaim is joined to that volume by a solid arrow labelled "bound to". Two café Pods on learn-worker2 reach the claim along dotted arrows labelled "mount". Two dashed outlines of deleted old Pods show that Pods come and go, while the volume and its orders stay.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description:
      'A grey platform, the cluster, with two teal worker Nodes on it: learn-worker on the left and learn-worker2 on the right.',
  },
  steps: {
    'files-vanish': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-2.3, 0.8, -0.3] },
      highlight: ['container', 'lost-file'],
      keyTerm: 'Writable layer',
      description:
        'A see-through violet Pod, scratch, stands on learn-worker. Inside it is a pink container. The order the container wrote to /tmp is now a faded orange sheet above it: the container restarted, and its own files went with the old container.',
    },
    'empty-dir': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-2.3, 0.8, -0.3] },
      highlight: ['empty-dir', 'kept-file'],
      keyTerm: 'emptyDir',
      description:
        'Beside the container, inside the scratch Pod, is a yellow tray: the emptyDir volume at /data. Its orange order sheet is still there after the restart. The tray belongs to the Pod, so it goes when the Pod is deleted.',
    },
    'claim-storage': {
      camera: { position: [1, 5, 8], target: [0.8, 0.8, 1.5] },
      highlight: ['claim', 'storage-class'],
      keyTerm: 'PersistentVolumeClaim',
      description:
        'The scratch Pod has gone. At the front stand a violet block, the standard StorageClass, and a yellow card, the cafe-data PersistentVolumeClaim, joined by a thin violet line. No volume exists yet: the claim is Pending until a Pod uses it.',
    },
    'mount-the-claim': {
      camera: { position: [2.3, 5.5, 7.5], target: [2.3, 0.6, 0.3] },
      highlight: ['volume', 'pod-1', 'pod-2', 'bind'],
      keyTerm: 'PersistentVolume',
      description:
        'An orange slab, the PersistentVolume, appears at the back of learn-worker2. A yellow line binds the claim to it. Two pink café Pods stand on learn-worker2, both on the same Node, with pink lines running from each Pod to the claim.',
    },
    'survive-restarts': {
      camera: { position: [2.3, 5.5, 7.5], target: [2.3, 0.6, 0.3] },
      highlight: ['volume', 'order', 'pod-1', 'pod-2'],
      keyTerm: 'Persistent storage',
      description:
        'The two old café Pods have fallen off the front of the cluster, faded. Two new Pods stand in their place, linked to the same claim. A yellow order sheet lies on the orange volume: the order is still there.',
    },
    'where-it-lives': {
      camera: { position: [3.5, 4, 4.5], target: [2.3, 0.5, -1.2] },
      highlight: ['volume', 'node-2'],
      keyTerm: 'Reclaim policy',
      description:
        'A close look at the orange volume on learn-worker2, outside every Pod. It is a folder on the Node’s own disk. Its reclaim policy, Delete, means it goes when the claim is deleted.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['storage-class'],
      keyTerm: 'Clean up',
      description:
        'The Pods, the claim and the volume have all gone, and with them the order. Only the two Nodes and the StorageClass are left, ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'claim-card',
      label: 'cafe-data PersistentVolumeClaim',
      explanation:
        'A PersistentVolumeClaim asks for storage: 1 GiB, ReadWriteOnce. The café Pods mount the claim, so every new Pod finds the same data.',
      position: [2.3, 1.7, 2.3],
    },
    {
      id: 'volume-slab',
      label: 'PersistentVolume',
      explanation:
        'The real storage, made by the provisioner when the first Pod needed the claim. On kind it is a folder on one Node, so every Pod that uses it runs on that Node.',
      position: [2.3, 0.9, -1.3],
    },
    {
      id: 'storage-class-block',
      label: 'standard StorageClass',
      explanation:
        'Describes one kind of storage and names a provisioner, here the local-path provisioner, which makes a PersistentVolume for each claim. Its reclaim policy is Delete.',
      position: [-1.6, 1.7, 2.3],
    },
  ],
});
