import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes in the Cloud · Cloud Load Balancers & Ingress — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A LoadBalancer Service getting a cloud load balancer address, then one Gateway sharing a single address',
  fallback: {
    image: '/scenes/kubernetes-cloud-cloud-load-balancers-and-ingress.svg',
    alt: 'Two ways into an AKS cluster. On the left, one LoadBalancer Service per app: the cafe and cafe-2 Services each get their own public IP address on the Azure Load Balancer, shown with solid arrows. On the right, one Gateway: a single public IP address leads to the Gateway, and dashed arrows show its routes sending cafe.localtest.me to the café and menu.localtest.me to another app. Below, a table lists each provider. GKE: a network load balancer per Service, GKE Ingress, and GKE Gateway. EKS: a Classic or Network Load Balancer per Service, Ingress with the AWS Load Balancer Controller, and Gateway API with the same controller. AKS: a public IP on the shared Azure Load Balancer, the NGINX Ingress add-on out of support since November 2026, and the application routing Gateway API.',
  },
  initial: {
    camera: { position: [0, 7.5, 10.5], target: [0, 0.4, 0] },
    description: 'An empty floor, waiting for a cluster.',
  },
  steps: {
    'ways-in': {
      camera: { position: [0, 6.5, 10], target: [0, 0.6, 0.6] },
      highlight: ['door-lb', 'door-ingress', 'door-gateway'],
      keyTerm: 'Load balancer',
      description:
        'A grey cluster with two teal Nodes and one pink café Pod. In front stand three doors: orange for a LoadBalancer Service, teal for an Ingress and violet for a Gateway, the three ways in from outside.',
    },
    'set-up': {
      camera: { position: [0, 6.5, 9], target: [0, 0.6, -0.4] },
      highlight: ['node-1', 'node-2', 'pod', 'engine'],
      keyTerm: 'Application routing add-on',
      description:
        "The doors have gone. The café Pod runs on the left Node. A small violet block on the right Node is the application routing add-on's gateway engine, waiting for a Gateway. A long orange bar at the front is the cluster's Azure Load Balancer, with one grey address for the Nodes' outbound traffic.",
    },
    'load-balancer-service': {
      camera: { position: [-1, 5.5, 8.5], target: [-1, 0.6, 1] },
      highlight: ['ip-cafe', 'line-cafe', 'load-balancer'],
      keyTerm: 'LoadBalancer Service',
      description:
        'A yellow public IP address appears on the load balancer, with a yellow line to the café Pod. The cloud controller made it as soon as the café Service became a LoadBalancer.',
    },
    'one-per-service': {
      camera: { position: [-1, 5.5, 8.5], target: [-1, 0.6, 1] },
      highlight: ['ip-cafe-2', 'line-cafe-2'],
      keyTerm: 'Public IP address',
      description:
        'A second yellow public IP address appears beside the first, with its own line to the same Pod: the cafe-2 Service. Every LoadBalancer Service adds another address, and another hourly charge.',
    },
    'share-one-door': {
      camera: { position: [2, 6, 8.5], target: [1.5, 0.8, -0.8] },
      highlight: ['engine', 'gateway-class'],
      keyTerm: 'Gateway API',
      description:
        'The second address has gone. A violet card stands at the back right: the approuting-istio GatewayClass, ready to make Gateways. The gateway engine on the right Node glows.',
    },
    'cafe-behind-gateway': {
      camera: { position: [0.5, 6, 9.5], target: [0.3, 0.7, 0.6] },
      highlight: ['gateway', 'ip-gateway', 'route', 'helpers'],
      keyTerm: 'HTTPRoute',
      description:
        "The café's own yellow address has gone. One violet address on the load balancer now leads to a violet Gateway door, run by two small helper blocks on the right Node. A violet route line carries cafe.localtest.me to the café Pod. A faint line and a faint Pod at the back show where another app would join the same door.",
    },
    'provider-options': {
      camera: { position: [0, 8, 3], target: [0, 0.6, -3.4] },
      highlight: ['provider-gke', 'provider-eks', 'provider-aks'],
      keyTerm: 'Ingress controller',
      description:
        'Behind the cluster stand three columns, left to right GKE, EKS and AKS. Each holds an orange block for its LoadBalancer Services, a teal block for its Ingress option and a violet block for its Gateway API option. The AKS teal block is faded, because its NGINX Ingress add-on is out of support.',
    },
    'clean-up': {
      camera: { position: [0, 7.5, 10.5], target: [0, 0.4, 0] },
      highlight: [],
      keyTerm: 'Clean up',
      description:
        'The Gateway, the load balancer addresses, the Pods and the cluster have all gone. Only the empty floor is left, so nothing is costing money.',
    },
  },
  hotspots: [
    {
      id: 'load-balancer',
      label: 'Azure Load Balancer',
      explanation:
        'AKS has one shared Azure Load Balancer called kubernetes. Each LoadBalancer Service adds its own public IP address and rules to it. On GKE and EKS, each Service gets a whole load balancer of its own.',
      position: [0, 1, 2.6],
    },
    {
      id: 'gateway',
      label: 'Gateway',
      explanation:
        'A Gateway is one shared door into the cluster. HTTPRoutes attach to it and send each host name or path to the right Service, so many apps share one address and one bill.',
      position: [1.8, 1.8, 1.3],
    },
    {
      id: 'gateway-class',
      label: 'GatewayClass approuting-istio',
      explanation:
        'A GatewayClass names the software that runs Gateways. On AKS, the application routing add-on provides approuting-istio. GKE and EKS provide their own classes.',
      position: [3.2, 1.6, -2.4],
    },
  ],
});
