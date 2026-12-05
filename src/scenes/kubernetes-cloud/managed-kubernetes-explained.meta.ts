import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Managed Kubernetes Explained — Scene data (no
 * Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title: 'A provider-managed control plane beside your own worker Nodes',
  fallback: {
    image: '/scenes/kubernetes-cloud-managed-kubernetes-explained.svg',
    alt: "A dotted line splits the picture in two. On the left, the provider's side holds the control plane, run as three copies, each with an API server and etcd, plus the scheduler and the controller manager; the provider backs up etcd, renews certificates, patches and upgrades it. On the right, your side holds a node pool of worker Nodes, each running café Pods; you look after your images, manifests, settings, who may use the cluster, and planning Node upgrades. A solid arrow labelled kubectl and kubelets over HTTPS joins your side to the API server.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0.5, 0.5, 0] },
    description: 'An empty floor, waiting for a cluster.',
  },
  steps: {
    'who-runs-it': {
      camera: { position: [-3.6, 5, 7], target: [-3.6, 0.6, 0] },
      highlight: ['own-node', 'api-server', 'etcd', 'scheduler', 'controller-manager'],
      keyTerm: 'Self-managed',
      description:
        'One grey platform, the learn-concepts Node, holds all four parts of the control plane: a tall yellow API server at the front and, behind it, etcd (teal), the scheduler (orange) and the controller manager (violet). Everything sits on a Node you own.',
    },
    'control-plane-chores': {
      camera: { position: [-3.6, 4.5, 6.5], target: [-3.6, 0.8, 0] },
      highlight: ['etcd', 'certificates'],
      keyTerm: 'Certificate',
      description:
        'Close-up of the same Node. Small white cards, the certificates, stand beside each part, and etcd glows: it must be backed up. These are the chores of running a control plane yourself.',
    },
    'managed-kubernetes': {
      camera: { position: [0.5, 7, 11], target: [0.5, 0.5, 0] },
      highlight: ['provider-platform', 'api-link', 'worker-1', 'worker-2'],
      keyTerm: 'Managed Kubernetes',
      description:
        "The grey Node becomes the provider's violet platform, behind a see-through wall. On it the control plane now runs as three copies, each a yellow API server with a teal etcd behind it. On your side of the wall, two grey worker Nodes run pink café Pods. A line runs along the front from the API servers to every worker Node.",
    },
    'shared-responsibility': {
      camera: { position: [0.5, 8, 10], target: [0.5, 0.4, 0] },
      highlight: ['provider-platform', 'wall', 'pods'],
      keyTerm: 'Shared responsibility',
      description:
        "The see-through wall glows: it is the line between the provider's jobs and yours. The violet platform and its control plane on the left are the provider's to look after. The café Pods on the right glow too: they, and the settings and access rules around them, are yours.",
    },
    'node-choices': {
      camera: { position: [2.8, 6, 8.5], target: [2.8, 0.5, 0] },
      highlight: ['node-pool', 'worker-3'],
      keyTerm: 'Node pool',
      description:
        'A flat teal tray appears under the worker Nodes: the node pool. A third Node joins it, as a fully managed mode would add one when Pods need more room. The provider can create, repair and size these Nodes, depending on the mode you choose.',
    },
    'paying-and-upgrading': {
      camera: { position: [0.5, 7, 11], target: [0.5, 0.5, 0] },
      highlight: ['version-control-plane', 'version-nodes'],
      keyTerm: 'Version skew',
      description:
        'Orange tags sit on top of each API server: the control plane has moved to a new Kubernetes version. Yellow tags on the front of each worker Node show they are still on the older version, and must be upgraded to follow.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 11], target: [0.5, 0.5, 0] },
      keyTerm: 'Clean up',
      description: 'Everything has gone: the practice cluster is deleted and the floor is empty again.',
    },
  },
  hotspots: [
    {
      id: 'managed-control-plane',
      label: 'Managed control plane',
      explanation:
        "The provider runs the API server, etcd, the scheduler and the controller manager on its own machines, as several copies. It backs up etcd, renews certificates, patches and upgrades it. You only see the API server's address.",
      position: [-3.6, 1.8, 0],
    },
    {
      id: 'responsibility-wall',
      label: 'Shared responsibility line',
      explanation:
        'Everything left of the wall is the provider’s job. Everything right of it, your images, manifests, Secrets and who may use the cluster, is yours. Nodes sit close to the line: how much the provider does for them depends on the mode you choose.',
      position: [-1.2, 2, 0],
    },
    {
      id: 'node-pool',
      label: 'Node pool',
      explanation:
        'A node pool (an EKS node group) is a set of worker Nodes, each a virtual machine, with the same size and set-up. GKE Autopilot, EKS Auto Mode and AKS Automatic add and size Nodes for you.',
      position: [2.8, 1.3, 1.6],
    },
  ],
});
