import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Deploying to AKS (Azure) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The az command creating an AKS cluster in Azure, then the café deployed from a registry and exposed',
  fallback: {
    image: '/scenes/kubernetes-cloud-deploying-to-aks.svg',
    alt: 'On the left, your computer runs az, docker and kubectl. On the right, the Azure region uksouth holds the resource group learn-rg. Inside it are an Azure Container Registry holding learn-cafe:1.0, and the AKS control plane, run by Microsoft and free on the Free tier. A dashed box, the node resource group MC_learn-rg_learn_uksouth, holds two Nodes, the one café Pod on Node 1, its disk and a load balancer with a public IP address. A solid arrow shows docker push from your computer to the registry, a dashed arrow shows kubectl talking to the control plane, and a dotted arrow shows visitors from the internet reaching the café Pod through the load balancer.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0.5, 0.4, 0] },
    description:
      'On the left, a small grey block is your computer. On the right, a wide grey platform is an Azure region, still empty.',
  },
  steps: {
    'the-plan': {
      camera: { position: [-1, 7.5, 10.5], target: [0, 0.4, 0] },
      highlight: ['laptop', 'resource-group'],
      keyTerm: 'Resource group',
      description:
        'Your computer glows on the left. On the Azure region, a pale pad appears: the resource group learn-rg, the folder that will hold everything this Lesson makes.',
    },
    'push-the-image': {
      camera: { position: [-3, 6, 8.5], target: [-2.5, 0.6, -0.8] },
      highlight: ['registry', 'image', 'push-line'],
      keyTerm: 'Azure Container Registry',
      description:
        'A teal box, the Azure Container Registry, appears at the back of the resource group. A line runs from your computer to it, and a small pink cube, the learn-cafe:1.0 image, sits inside it.',
    },
    'create-the-cluster': {
      camera: { position: [1, 7, 9.5], target: [1, 0.5, 0] },
      highlight: ['control-plane', 'node-1', 'node-2'],
      keyTerm: 'AKS cluster',
      description:
        "A see-through purple block appears at the front left: the AKS control plane, run by Microsoft. On the right, inside a pale yellow area, two grey slabs appear: the cluster's two Nodes, Azure virtual machines.",
    },
    'connect-kubectl': {
      camera: { position: [-2.5, 6.5, 9.5], target: [-2.5, 0.5, 0.6] },
      highlight: ['laptop', 'kubectl-line', 'control-plane'],
      keyTerm: 'Context',
      description:
        'A purple line now joins your computer to the control plane. kubectl has a context called learn, so its commands go to Azure instead of kind.',
    },
    'deploy-the-cafe': {
      camera: { position: [2.5, 5.5, 8], target: [2.5, 0.6, 0] },
      highlight: ['pod', 'disk', 'ghost-pod'],
      keyTerm: 'ReadWriteOnce',
      description:
        'A pink café Pod stands on the left Node, with a yellow disk beside it holding the orders. A faint pink Pod on the right Node is the second Pod you removed: the disk plugs into one Node at a time, so the café runs one Pod, and the old Pod stops before a new one starts.',
    },
    'expose-the-cafe': {
      camera: { position: [2.5, 5.5, 9.5], target: [2.5, 0.6, 1.2] },
      highlight: ['load-balancer', 'public-ip', 'lb-line'],
      keyTerm: 'LoadBalancer Service',
      description:
        'An orange bar, the Azure Load Balancer, appears at the front with a small yellow public IP address on top. A line runs from it to the café Pod: visitors from the internet now reach the café.',
    },
    'what-azure-made': {
      camera: { position: [3, 8, 9], target: [2.5, 0.4, 0] },
      highlight: ['node-group', 'node-1', 'node-2', 'disk', 'load-balancer'],
      keyTerm: 'Node resource group',
      description:
        'The pale yellow area glows: it is the MC_ node resource group, holding the Nodes, the disk and the load balancer. These cost money every hour. The control plane outside it is free on the Free tier.',
    },
    'clean-up': {
      camera: { position: [0, 8, 11], target: [0.5, 0.4, 0] },
      highlight: ['laptop'],
      keyTerm: 'Clean up',
      description:
        'The registry, the cluster, the Nodes, the disk and the load balancer have all gone. Only your computer and the empty Azure region are left, so nothing is costing money.',
    },
  },
  hotspots: [
    {
      id: 'control-plane',
      label: 'AKS control plane',
      explanation:
        'Microsoft runs the control plane on its own machines, so it never appears in kubectl get nodes. On the Free tier there is no charge for it, but also no uptime guarantee.',
      position: [-2.5, 1.5, 1.2],
    },
    {
      id: 'node-group',
      label: 'MC_ node resource group',
      explanation:
        'AKS keeps the Nodes, disks, load balancer and public IP addresses in a second resource group whose name starts with MC_. It is deleted along with the cluster.',
      position: [2.5, 1.6, -1.6],
    },
    {
      id: 'load-balancer',
      label: 'Azure Load Balancer',
      explanation:
        'Changing the café Service to type LoadBalancer makes Azure give it a public IP address on this load balancer, which passes traffic on to the café Pod.',
      position: [2.5, 1.2, 2.6],
    },
  ],
});
