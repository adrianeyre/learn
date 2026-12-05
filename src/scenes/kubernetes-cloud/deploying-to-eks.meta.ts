import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Deploying to EKS (AWS) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'eksctl creating an EKS cluster, then the café deployed from ECR and exposed',
  fallback: {
    image: '/scenes/kubernetes-cloud-deploying-to-eks.svg',
    alt: 'Your computer pushes the café image to an ECR repository called learn-cafe, and eksctl reads the file eks-cluster.yaml to build CloudFormation stacks. They make an EKS cluster in eu-west-2 with a control plane run by AWS and two t3.medium Nodes in a managed node group. One café Pod runs on a Node with an EBS volume plugged in. A dashed arrow shows the Node pulling the image from ECR. A Classic Load Balancer with a public hostname sends visitors from the internet to the café Pod.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'An empty floor in AWS, with your computer on the left. Nothing has been created yet.',
  },
  steps: {
    'get-ready': {
      camera: { position: [-3, 5, 7.5], target: [-3.5, 0.5, 0.5] },
      highlight: ['laptop'],
      keyTerm: 'Managed Kubernetes',
      description:
        'Your computer, a violet block, sits on the left with the AWS CLI and eksctl ready. The floor where the cluster will go is still empty.',
    },
    'push-image': {
      camera: { position: [-3, 5, 6.5], target: [-4, 0.6, 0] },
      highlight: ['registry', 'image', 'push-line'],
      keyTerm: 'ECR',
      description:
        'A yellow block appears at the back left: the learn-cafe repository in ECR. A pink cube, the café image, travels along a line from your computer into it.',
    },
    'describe-cluster': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-3.3, 0.6, 1.5] },
      highlight: ['config-file'],
      keyTerm: 'eksctl config file',
      description:
        'A thin teal card stands beside your computer: eks-cluster.yaml. It describes the cluster, a node group of two t3.medium Nodes, no NAT gateway, and the storage driver with a default StorageClass.',
    },
    'create-cluster': {
      camera: { position: [1.5, 6.5, 9], target: [1.5, 0.5, -0.5] },
      highlight: ['cluster', 'control-plane', 'node-a', 'node-b', 'stacks'],
      keyTerm: 'Managed node group',
      description:
        'A wide grey platform appears: the learn cluster in eu-west-2. A teal control plane, run by AWS, stands at the back, and two see-through violet slabs are the managed Nodes. Three stacked slabs on the right are eksctl’s CloudFormation stacks. A line joins your computer to the cluster: kubectl now talks to EKS.',
    },
    'deploy-cafe': {
      camera: { position: [0, 5.5, 7.5], target: [0.5, 0.6, 0.5] },
      highlight: ['pod', 'disk', 'pull-line'],
      keyTerm: 'ReadWriteOnce',
      description:
        'One pink café Pod stands on the left Node, with a yellow EBS volume plugged in beside it. A line from ECR shows the Node pulling the image. The right Node has no café Pod, because the volume plugs into one Node at a time.',
    },
    'expose-cafe': {
      camera: { position: [0, 6, 9.5], target: [0, 0.5, 1.5] },
      highlight: ['load-balancer', 'lb-line', 'visit-line'],
      keyTerm: 'LoadBalancer Service',
      description:
        'An orange bar appears at the front of the cluster: a Classic Load Balancer with a public hostname. A line runs from it to the café Pod, and another from your computer to it: curl reaches the café over the internet.',
    },
    'look-around': {
      camera: { position: [3, 7, 9], target: [1.5, 0.5, 0] },
      highlight: ['node-a', 'node-b', 'load-balancer', 'disk', 'stacks'],
      keyTerm: 'Cloud resources',
      description:
        'The Nodes, the stacks, the load balancer and the volume glow: all real AWS resources. The stacks belong to eksctl, but the load balancer and the volume were made because Kubernetes objects asked for them.',
    },
    'clean-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['laptop'],
      keyTerm: 'Clean up',
      description:
        'The load balancer and volume go first, then eksctl deletes its stacks and the cluster, then the ECR repository goes. Only your computer is left, and nothing in AWS is costing money.',
    },
  },
  hotspots: [
    {
      id: 'stacks',
      label: 'CloudFormation stacks',
      explanation:
        'eksctl creates the cluster, its network and its Nodes as CloudFormation stacks named eksctl-learn-…. eksctl delete cluster with --wait removes them all and reports any problem.',
      position: [5.6, 1.3, -1.7],
    },
    {
      id: 'cafe-volume',
      label: 'The café Pod and its EBS volume',
      explanation:
        'The storage driver turned the cafe-data claim into an EBS volume. It is ReadWriteOnce, so it plugs into one Node at a time: that is why the café runs one Pod with the Recreate strategy.',
      position: [0.3, 1.8, 0.8],
    },
    {
      id: 'load-balancer',
      label: 'Classic Load Balancer',
      explanation:
        'Changing the Service to type LoadBalancer made AWS create this, with a public hostname ending in elb.amazonaws.com. Delete the Service before the cluster, so it is removed and stops costing money.',
      position: [1.2, 1.3, 3.1],
    },
  ],
});
