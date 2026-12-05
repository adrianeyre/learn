import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Cloud Identity & Access — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Pods mapped to cloud identities on GKE, EKS and AKS, reading a storage bucket with no keys',
  fallback: {
    image: '/scenes/kubernetes-cloud-cloud-identity-and-access.svg',
    alt: 'Three columns, one per provider. In each, a Pod runs as the Kubernetes ServiceAccount specials-reader. A dashed arrow carries the ServiceAccount token to a cloud identity: on GKE, Workload Identity Federation for GKE, where the ServiceAccount itself is the principal; on EKS, EKS Pod Identity, mapping to an IAM role through a pod identity association; on AKS, Microsoft Entra Workload ID, mapping to a managed identity through a federated credential. A solid arrow from each cloud identity to a storage bucket is the permission to read it, such as Storage Object Viewer. A crossed-out key at the bottom says no keys are stored in the cluster.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.5, -0.5] },
    description:
      'Three empty grey platforms stand side by side: places for a GKE, an EKS and an AKS cluster. Behind them, three empty spots wait for storage buckets.',
  },
  steps: {
    'trouble-with-keys': {
      camera: { position: [-3.5, 5.5, 7.5], target: [-3.5, 0.8, -0.5] },
      highlight: ['key', 'secret'],
      keyTerm: 'Key',
      description:
        'On the left cluster, a pink Pod sits beside a yellow Secret card with a small dark key inside it. A line runs straight from the key to a bucket at the back. This is the risky old way: anyone who copies the key can read the bucket.',
    },
    'swap-tokens': {
      camera: { position: [0, 8, 11], target: [0, 0.5, -0.5] },
      highlight: ['gke-sa', 'eks-sa', 'aks-sa', 'gke-identity', 'eks-identity', 'aks-identity'],
      keyTerm: 'Workload identity',
      description:
        'The key and Secret have gone. In all three columns, a teal ServiceAccount card stands beside the Pod, and a teal line runs from it to a violet block in the middle: a cloud identity. GKE uses Workload Identity Federation for GKE, EKS uses EKS Pod Identity and AKS uses Microsoft Entra Workload ID.',
    },
    'create-cluster-and-bucket': {
      camera: { position: [-3.5, 6, 8], target: [-3.5, 0.5, -1] },
      highlight: ['gke-cluster', 'gke-bucket'],
      keyTerm: 'Autopilot cluster',
      description:
        'Only the left column is in use now: the GKE Autopilot cluster platform at the front, and a yellow bucket at the back holding specials.txt.',
    },
    'no-access-yet': {
      camera: { position: [-3.5, 6, 8], target: [-3.5, 0.5, -1] },
      highlight: ['gke-pod', 'gke-sa', 'gke-barrier'],
      keyTerm: 'ServiceAccount',
      description:
        'A pink Pod and its teal specials-reader ServiceAccount card stand on the GKE cluster, linked to a violet cloud identity. A grey wall stands between the identity and the bucket: Google Cloud knows who the Pod is, but IAM says 403, forbidden.',
    },
    'grant-access': {
      camera: { position: [-3.5, 6, 8], target: [-3.5, 0.5, -1] },
      highlight: ['gke-binding', 'gke-identity'],
      keyTerm: 'Role binding',
      description:
        'The wall has gone. An orange line now joins the violet identity to the bucket: a role binding that gives the ServiceAccount Storage Object Viewer on this one bucket only.',
    },
    'read-the-specials': {
      camera: { position: [-3.5, 5.5, 7.5], target: [-3.5, 0.8, -0.5] },
      highlight: ['gke-pod', 'gke-file'],
      keyTerm: 'Short-lived credentials',
      description:
        'A small white sheet, specials.txt, now sits on top of the Pod: it read the file through its identity. Nothing in the cluster changed and no key was stored.',
    },
    'eks-and-aks': {
      camera: { position: [0, 8, 11], target: [0, 0.5, -0.5] },
      highlight: ['eks-identity', 'aks-identity', 'eks-binding', 'aks-binding'],
      keyTerm: 'Pod identity association',
      description:
        'The middle and right columns fill in the same way. On EKS, the Pod maps to an IAM role through a pod identity association. On AKS, it maps to a managed identity through a federated credential. Each identity has an orange line to its own bucket.',
    },
    'clean-up': {
      camera: { position: [0, 8, 11], target: [0, 0.5, -0.5] },
      keyTerm: 'Clean up',
      description:
        'Every cluster, Pod, identity, line and bucket has gone. Only the empty floor is left, so nothing is still costing money.',
    },
  },
  hotspots: [
    {
      id: 'gke-principal',
      label: 'GKE principal',
      explanation:
        'With Workload Identity Federation for GKE, the ServiceAccount itself is a principal in Google Cloud IAM, named from the project number, the workload identity pool, the namespace and the ServiceAccount name.',
      position: [-3.5, 1.4, -0.6],
    },
    {
      id: 'eks-association',
      label: 'EKS pod identity association',
      explanation:
        'EKS Pod Identity joins a ServiceAccount to an IAM role. The Pod Identity Agent on each Node hands the Pod short-lived credentials for that role.',
      position: [0, 1.4, -0.6],
    },
    {
      id: 'aks-federated-credential',
      label: 'AKS federated credential',
      explanation:
        'Microsoft Entra Workload ID trusts tokens from the cluster for one ServiceAccount, through a federated credential on a managed identity. The ServiceAccount is annotated with the identity client ID.',
      position: [3.5, 1.4, -0.6],
    },
  ],
});
