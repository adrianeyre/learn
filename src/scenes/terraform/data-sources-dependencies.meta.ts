import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Data Sources & Dependencies — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's resources laid out left to right in the order Terraform makes them, joined by dotted dependency paths, with a data source reading from Docker Hub and depends_on moving the menu after the orders store",
  fallback: {
    image: '/scenes/terraform-data-sources-dependencies.svg',
    alt: 'A dependency graph drawn left to right, in the order Terraform makes things. Far left, a pink see-through cloud labelled "data source, reads Docker Hub", for docker_registry_image. Next column: a yellow nginx image, a yellow Redis image, a grey network, cafe-net, and a teal volume. Middle column: a purple orders container, joined by dotted lines to the Redis image, the network and the volume. Right column: an orange menu container, joined by a dotted line to the nginx image, which is joined to the data source. A thick orange line labelled depends_on joins the menu to the orders container. A note says: no line from the menu to the network, because the path through the orders container already covers it.',
  },
  initial: {
    camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
    description:
      "The café's parts laid out on the floor: two yellow images, a grey network, a teal volume, the purple orders container and the orange menu container.",
  },
  steps: {
    'terraform-chooses-the-order': {
      camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
      highlight: ['first-wave'],
      keyTerm: 'Dependency order',
      description:
        'The images, the network and the volume, which need nothing, line up on the left: Terraform makes them all at once. Dotted paths lead from them to the containers that use them. The menu needs only its image, so it starts beside the orders store, without waiting for the network.',
    },
    'implicit-dependencies': {
      camera: { position: [-1, 6, 9], target: [-1, 0.4, 0] },
      highlight: ['implicit-links'],
      keyTerm: 'Implicit dependency',
      description:
        "Each dotted path is a reference, such as docker_network.cafe.name. A new path joins the network to the menu, because the menu now joins the café's network. Terraform found every path by reading the code.",
    },
    'data-sources': {
      camera: { position: [-4, 6, 8], target: [-4, 0.8, -1] },
      highlight: ['data-source'],
      keyTerm: 'Data source',
      description:
        "A pink see-through cloud appears at the far left: the data source, reading the nginx image's digest from Docker Hub. A path joins it to the nginx image, which now pulls again whenever the digest changes. Terraform makes nothing for the data source; it only reads.",
    },
    'explicit-dependencies': {
      camera: { position: [1.5, 7, 10], target: [1.5, 0.4, 0] },
      highlight: ['depends-on', 'menu'],
      keyTerm: 'depends_on',
      description:
        "The menu container moves to the right, after the orders store, and a bold orange path joins them: depends_on. The menu finds the orders store by a name typed as text, which Terraform can't see, so this dependency is written down by hand.",
    },
    'dependency-graph': {
      camera: { position: [0, 10, 11], target: [0, 0.4, 0] },
      highlight: ['implicit-links', 'depends-on'],
      keyTerm: 'Dependency graph',
      description:
        'The whole graph, as terraform graph prints it. The path from the network to the menu has gone: the menu already waits for the network through the orders store, so Terraform leaves out the shortcut. Destroying follows the paths backwards, menu first.',
    },
  },
  hotspots: [],
});
