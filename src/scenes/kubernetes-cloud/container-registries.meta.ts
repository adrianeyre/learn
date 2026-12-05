import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Container Registries — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café image pushed from a laptop to Artifact Registry, ECR and ACR, then pulled by clusters',
  fallback: {
    image: '/scenes/kubernetes-cloud-container-registries.svg',
    alt: 'On the left, your computer holds the learn-cafe:1.0 image, built for linux/amd64. Three arrows labelled docker push carry it to three cloud registries: Artifact Registry on Google Cloud in europe-west2, Amazon ECR on AWS in eu-west-2, and Azure Container Registry in uksouth. Each registry holds a copy of learn-cafe:1.0. To the right of each registry, a cluster in the same region pulls the image along a dashed arrow, allowed by a cloud identity rather than a password: Artifact Registry Reader for GKE, a Node IAM role for EKS and AcrPull for AKS.',
  },
  initial: {
    camera: { position: [0, 7.5, 10.5], target: [0, 0.5, 0] },
    description:
      'On the left, a grey platform is your computer. On the right, three empty platforms stand in a column: three cloud registries.',
  },
  steps: {
    'why-a-cloud-registry': {
      camera: { position: [0, 7.5, 10.5], target: [0, 0.5, 0] },
      highlight: ['laptop', 'image', 'ar', 'ecr', 'acr'],
      keyTerm: 'Cloud registry',
      description:
        'A pink box, the learn-cafe:1.0 image, sits on your computer on the left. On the right are three empty cloud registries: teal Artifact Registry at the back, orange ECR in the middle and violet ACR at the front. A cluster in the cloud can reach them, but not your computer.',
    },
    'get-ready': {
      camera: { position: [-3.5, 4.5, 6.5], target: [-3.5, 0.8, 0] },
      highlight: ['image', 'chip'],
      keyTerm: 'Platform',
      description:
        'The camera moves close to your computer. A small yellow chip sits on top of the café image: it is built for amd64, the x86-64 kind of CPU that most cloud Nodes use, even if your own computer is Arm.',
    },
    'artifact-registry': {
      camera: { position: [-0.5, 6, 7.5], target: [0, 0.5, -2.5] },
      highlight: ['ar', 'ar-image', 'push-ar'],
      keyTerm: 'Artifact Registry',
      description:
        'A teal line runs from your computer to the teal Artifact Registry platform at the back, and a copy of the pink image now sits on it. That is docker push to europe-west2-docker.pkg.dev.',
    },
    'amazon-ecr': {
      camera: { position: [-0.5, 6, 8.5], target: [0, 0.5, 0] },
      highlight: ['ecr', 'ecr-image', 'push-ecr'],
      keyTerm: 'Amazon ECR',
      description:
        'An orange line runs from your computer to the orange ECR platform in the middle, and a second copy of the image sits on it, in the learn-cafe repository in eu-west-2.',
    },
    'azure-acr': {
      camera: { position: [-0.5, 6, 10], target: [0, 0.5, 2.5] },
      highlight: ['acr', 'acr-image', 'push-acr'],
      keyTerm: 'Azure Container Registry',
      description:
        'A violet line runs from your computer to the violet ACR platform at the front, and a third copy of the image sits on it, in your registry in uksouth.',
    },
    'how-clusters-pull': {
      camera: { position: [3, 7, 9.5], target: [2.5, 0.5, 0] },
      highlight: ['gke', 'eks', 'aks', 'pull-gke', 'pull-eks', 'pull-aks'],
      keyTerm: 'Pull permission',
      description:
        'A yellow cluster appears to the right of each registry, in the same region. A short line joins each registry to its cluster: the Nodes pull the image using a cloud identity that IAM allows to read, not a stored password.',
    },
    'clean-up': {
      camera: { position: [0, 7.5, 10.5], target: [0, 0.5, 0] },
      highlight: ['laptop', 'image'],
      keyTerm: 'Clean up',
      description:
        'The three registries, their images, the lines and the clusters have all gone. Only your computer is left, still holding the café image for later Lessons.',
    },
  },
  hotspots: [
    {
      id: 'amd64-chip',
      label: 'Built for amd64',
      explanation:
        'Cloud Nodes are usually x86-64 computers, which Docker calls amd64. Building with --platform linux/amd64 means the image runs on them, even if you built it on an Arm Mac.',
      position: [-3.5, 1.7, 0],
    },
    {
      id: 'ecr-repository',
      label: 'Amazon ECR repository',
      explanation:
        'In ECR each image has its own repository, here learn-cafe in eu-west-2. Docker signs in with a 12-hour password from aws ecr get-login-password.',
      position: [1.5, 1.4, 0],
    },
    {
      id: 'acr-registry',
      label: 'Azure Container Registry',
      explanation:
        'An ACR registry has a name that is unique in the world and becomes its host, NAME.azurecr.io. The Basic tier costs a little every day, so delete it when you are done.',
      position: [1.5, 1.4, 2.5],
    },
  ],
});
