import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Deploying to GKE (GCP) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'gcloud creating a GKE Autopilot cluster, then the café deployed from Artifact Registry and exposed',
  fallback: {
    image: '/scenes/kubernetes-cloud-deploying-to-gke.svg',
    alt: 'Your computer pushes the café image to an Artifact Registry repository called learn. A GKE Autopilot cluster in europe-west2 has a control plane run by Google and Nodes that Autopilot adds. One café Pod runs on a Node with a persistent disk plugged in. A dashed arrow shows the Node pulling the image from the registry. A cloud load balancer with a public IP address sends visitors from the internet to the café Pod.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'An empty floor in Google Cloud, with your computer on the left. Nothing has been created yet.',
  },
  steps: {
    'get-ready': {
      camera: { position: [-3, 5, 7.5], target: [-3.5, 0.5, 0.5] },
      highlight: ['laptop'],
      keyTerm: 'Managed Kubernetes',
      description:
        'Your computer, a violet block, sits on the left with gcloud signed in to your project. The floor where the cluster will go is still empty.',
    },
    'push-image': {
      camera: { position: [-3, 5, 6.5], target: [-4, 0.6, 0] },
      highlight: ['registry', 'image', 'push-line'],
      keyTerm: 'Artifact Registry',
      description:
        'A yellow block appears at the back left: the learn repository in Artifact Registry. A pink cube, the café image, travels along a line from your computer into it.',
    },
    'create-cluster': {
      camera: { position: [1, 6.5, 8.5], target: [1.2, 0.5, -0.5] },
      highlight: ['cluster', 'control-plane'],
      keyTerm: 'Autopilot',
      description:
        'A wide grey platform appears: the learn cluster in europe-west2. At its back stands a teal block, the control plane, which Google runs for you. There are no Nodes yet: Autopilot adds them when Pods need room.',
    },
    'connect-kubectl': {
      camera: { position: [-1.5, 6, 8.5], target: [-1.5, 0.5, 0] },
      highlight: ['laptop', 'kube-link', 'control-plane'],
      keyTerm: 'kubeconfig context',
      description:
        'A glowing line now joins your computer to the cluster: get-credentials saved a new context, so kubectl talks to GKE instead of kind.',
    },
    'deploy-cafe': {
      camera: { position: [0, 5.5, 7.5], target: [0.5, 0.6, 0.5] },
      highlight: ['node-a', 'pod', 'disk', 'pull-line'],
      keyTerm: 'ReadWriteOnce',
      description:
        'Autopilot adds two see-through violet slabs, the Nodes. One pink café Pod stands on the left Node, with a yellow disk plugged in beside it. A line from the registry shows the Node pulling the image. There is only one Pod, because the disk plugs into one Node at a time.',
    },
    'expose-cafe': {
      camera: { position: [0, 6, 9.5], target: [0, 0.5, 1.5] },
      highlight: ['load-balancer', 'lb-line', 'visit-line'],
      keyTerm: 'LoadBalancer Service',
      description:
        'An orange bar appears at the front of the cluster: the cloud load balancer, with a public IP address. A line runs from it to the café Pod, and another from your computer to it: curl reaches the café over the internet.',
    },
    'look-around': {
      camera: { position: [2.5, 7, 9], target: [1, 0.5, 0.5] },
      highlight: ['node-a', 'node-b', 'load-balancer', 'disk'],
      keyTerm: 'Cloud resources',
      description:
        'The Nodes, the load balancer and the disk glow: all real Google Cloud resources, made for you by Autopilot and by Kubernetes objects. The disk and load balancer are what get left behind if you delete the cluster first.',
    },
    'clean-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['laptop'],
      keyTerm: 'Clean up',
      description:
        'The load balancer and disk go first, then the cluster, then the registry. Only your computer is left, and nothing in Google Cloud is costing money.',
    },
  },
  hotspots: [
    {
      id: 'control-plane',
      label: 'Control plane, run by Google',
      explanation:
        'GKE runs the API server, etcd and the other control plane parts for you, copied across the zones of europe-west2. You pay a cluster fee of $0.10 an hour, which the free tier covers for one Autopilot cluster.',
      position: [1.2, 1.8, -1.7],
    },
    {
      id: 'cafe-disk',
      label: 'The café Pod and its disk',
      explanation:
        'The storage claim cafe-data became a real persistent disk. It is ReadWriteOnce, so it plugs into one Node at a time: that is why the café runs one Pod with the Recreate strategy.',
      position: [0.3, 1.8, 0.8],
    },
    {
      id: 'load-balancer',
      label: 'Cloud load balancer',
      explanation:
        'Changing the Service to type LoadBalancer made Google Cloud create this, with a public IP address. Delete the Service before the cluster, so it is removed and stops costing money.',
      position: [1.2, 1.3, 3.1],
    },
  ],
});
