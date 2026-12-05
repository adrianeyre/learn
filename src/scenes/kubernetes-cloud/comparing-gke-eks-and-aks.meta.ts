import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Comparing GKE, EKS & AKS — Scene data (no
 * Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title: 'GKE, EKS and AKS clusters side by side',
  fallback: {
    image: '/scenes/kubernetes-cloud-comparing-gke-eks-and-aks.svg',
    alt: 'Three clusters stand side by side, each with a control plane at the top and café Pods on Nodes below. GKE, on the left, has Autopilot Nodes managed by Google, drawn with a dashed border, plus Artifact Registry and Workload Identity Federation for GKE. EKS, in the middle, has a managed node group with a solid border, plus Amazon ECR and EKS Pod Identity. AKS, on the right, has a node pool with a solid border, plus Azure Container Registry and Microsoft Entra Workload ID. Under each, a row gives the control-plane price and version support: GKE about $0.10 an hour, one cluster covered by a credit, about 14 months or up to 24; EKS about $0.10 an hour, 14 months plus 12 extended; AKS Free tier $0 or Standard about $0.10 an hour, about 12 months plus 12 long-term. Arrows from one box of your manifests at the top reach all three clusters.',
  },
  initial: {
    camera: { position: [0, 8, 12], target: [0, 0.5, 0] },
    description: 'Three grey platforms stand side by side: GKE on the left, EKS in the middle and AKS on the right.',
  },
  steps: {
    'same-kubernetes': {
      camera: { position: [0, 8, 12], target: [0, 1, 0] },
      highlight: ['manifests', 'pods'],
      keyTerm: 'Certified Kubernetes',
      description:
        'Three clusters stand side by side, each with a violet control plane at the back and pink café Pods on Nodes at the front. A pink card above them, your manifests, has lines down to all three control planes: the same files run on each.',
    },
    'create-and-connect': {
      camera: { position: [0, 6.5, 11], target: [0, 1, 1] },
      highlight: ['kubectl', 'contexts'],
      keyTerm: 'Kubeconfig context',
      description:
        'A grey block at the front, your computer with kubectl, has lines running back to each of the three control planes: one kubeconfig context per cluster.',
    },
    nodes: {
      camera: { position: [0, 6, 9], target: [0, 0.5, 0.5] },
      highlight: ['gke-nodes', 'eks-nodes', 'aks-nodes'],
      keyTerm: 'Node mode',
      description:
        "The Nodes glow. GKE's Nodes on the left are violet: in Autopilot, Google looks after them. EKS's managed node group and AKS's node pool stay grey: you pick their size and count, and the provider creates and repairs them.",
    },
    'around-the-cluster': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 0.5] },
      highlight: ['load-balancers', 'registries', 'identities'],
      keyTerm: 'Cloud integrations',
      description:
        "Each cluster gains three cloud services: an orange load balancer in front, a teal image registry at the back left and a yellow identity key at the back right. They're the same three ideas on each cloud, with different names.",
    },
    'prices-and-versions': {
      camera: { position: [0, 6, 12], target: [0, 1.2, -1.5] },
      highlight: ['coins', 'support-bars'],
      keyTerm: 'Version support',
      description:
        'Behind each cluster stands a bar showing how long a Kubernetes version is supported: a teal part for standard support and an orange part for paid extra support. EKS has the tallest bar, 14 plus 12 months. Yellow coins beside GKE and EKS show the hourly control-plane fee; AKS on its Free tier has none.',
    },
    choosing: {
      camera: { position: [0, 9, 13], target: [0, 1, 0] },
      highlight: ['manifests', 'gke', 'eks', 'aks'],
      keyTerm: 'Choosing a provider',
      description:
        'The whole picture: three clusters, each with its own services around it, and one set of manifests above that runs on all three. Any of them can run the café.',
    },
  },
  hotspots: [
    {
      id: 'gke-cluster',
      label: 'GKE (Google Cloud)',
      explanation:
        'GKE recommends Autopilot, where Google manages the Nodes and you mostly pay for what Pods ask for. It upgrades clusters through release channels, and uses Artifact Registry and Workload Identity Federation for GKE.',
      position: [-4.2, 1.8, 0],
    },
    {
      id: 'eks-cluster',
      label: 'EKS (AWS)',
      explanation:
        'EKS starts with managed node groups, made easily with eksctl, or Auto Mode for AWS-managed Nodes. You start upgrades yourself, with 14 months of standard support plus 12 of paid extended support. It uses Amazon ECR and EKS Pod Identity.',
      position: [0, 1.8, 0],
    },
    {
      id: 'aks-cluster',
      label: 'AKS (Azure)',
      explanation:
        'AKS has a Free tier with no control-plane charge, node pools for system helpers and your apps, and AKS Automatic for Azure-managed Nodes. It uses Azure Container Registry and Microsoft Entra Workload ID.',
      position: [4.2, 1.8, 0],
    },
  ],
});
