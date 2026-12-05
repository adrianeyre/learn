import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Ingress — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Web traffic entering the cluster through an Ingress controller and routed by host and path to Services',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-ingress.svg',
    alt: 'Requests from your computer on ports 8080 and 8443 enter the cluster through one front door, the Traefik Ingress controller on the control-plane Node. Ingress rules send cafe.localtest.me and cakes.localtest.me to the cafe Service and its two café Pods with solid arrows, and send cafe.localtest.me/kitchen to the kitchen Service and its Pod with a dashed arrow. HTTPS on port 8443 is shown with a padlock and a dotted line.',
  },
  initial: {
    camera: { position: [0, 7, 10.5], target: [0, 0.5, 0] },
    description: 'A wide grey platform, the learn cluster, with your computer standing on the floor in front of it.',
  },
  steps: {
    'one-front-door': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.5, 0.8] },
      highlight: ['load-balancers'],
      keyTerm: 'Ingress',
      description:
        'Two Services stand in the cluster, each with its own orange load balancer box outside the front edge. Every Service that needs visitors gets its own load balancer, which costs money each time.',
    },
    'install-controller': {
      camera: { position: [0, 5, 8.5], target: [0, 0.6, 1.8] },
      highlight: ['controller', 'port-web'],
      keyTerm: 'Ingress controller',
      description:
        'The load balancers have gone, and so have the Services for now. A wide yellow gate, the Traefik Ingress controller, stands at the front of the cluster on the control-plane Node. A teal line joins it to your computer: port 8080 on your computer leads straight to it.',
    },
    'host-routing': {
      camera: { position: [-1.5, 5.5, 8.5], target: [-1.5, 0.7, 0.2] },
      highlight: ['ingress-cafe', 'route-cafe', 'cafe-service'],
      keyTerm: 'Host-based routing',
      description:
        'A teal rule card, the cafe Ingress, stands beside the gate. A teal line runs from the gate to the cafe Service on the left and on to its two pink café Pods: requests for cafe.localtest.me go this way.',
    },
    'path-routing': {
      camera: { position: [1.5, 5.5, 8.5], target: [1.5, 0.7, 0.2] },
      highlight: ['ingress-kitchen', 'route-kitchen', 'kitchen-service'],
      keyTerm: 'Path-based routing',
      description:
        'A violet rule card, the kitchen Ingress, appears on the right. A violet line runs from the gate to the kitchen Service and its violet Pod: requests for the path /kitchen go there, and every other path still goes to the café.',
    },
    'ingress-class': {
      camera: { position: [-2.5, 5, 8], target: [-2.5, 0.8, 1.2] },
      highlight: ['ingress-cakes', 'class-badge'],
      keyTerm: 'IngressClass',
      description:
        'A small teal tag on top of the gate stands for its IngressClass, traefik. A pale grey rule card, cakes, stands apart with no line to the gate: it asked for the class nobody, so Traefik ignores it until its class is changed to traefik.',
    },
    'https-and-next': {
      camera: { position: [0, 4.5, 8], target: [0, 0.7, 2] },
      highlight: ['padlock', 'port-secure'],
      keyTerm: 'TLS',
      description:
        'The cakes card has turned teal and joined the café route. A second, orange line now joins your computer to the gate for port 8443, and a dark padlock sits on the gate: the controller handles HTTPS.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10.5], target: [0, 0.5, 0] },
      highlight: ['cluster'],
      keyTerm: 'Clean up',
      description:
        'The gate, the rule cards, the Services, the Pods and every line have gone. Only the empty cluster and your computer are left.',
    },
  },
  hotspots: [
    {
      id: 'controller',
      label: 'Traefik Ingress controller',
      explanation:
        'The Ingress controller is a program running in the cluster. It reads every Ingress of its class and sends each web request to the right Service. kind joins its ports 80 and 443 to 8080 and 8443 on your computer.',
      position: [0, 1.6, 2],
    },
    {
      id: 'ingress-rules',
      label: 'Ingress rules',
      explanation:
        'An Ingress resource holds rules: a host name, a path and the Service to send matching requests to. When more than one path matches, the longest one wins.',
      position: [-3.6, 1.9, 2],
    },
    {
      id: 'kitchen-service',
      label: 'kitchen Service',
      explanation:
        'A second Service behind the same front door. Requests for cafe.localtest.me/kitchen reach it, while every other path on that host goes to the café.',
      position: [2.2, 1.2, -0.4],
    },
  ],
});
