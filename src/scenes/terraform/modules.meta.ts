import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Modules — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's cafe-site module as a blueprint, called twice to make the menu and specials pages, with a registry module supplying the pages and outputs flowing back to the root module",
  fallback: {
    image: '/scenes/terraform-modules.svg',
    alt: 'At the back, a purple see-through box labelled modules/cafe-site, holding a yellow image and an orange container, with four small purple inputs on its left (name, port, page, network) and two pink outputs on its right (url, container_name). In front of it, two copies made from it, each a purple see-through box with a yellow image and an orange container: on the left module.menu on port 8080, on the right module.specials on port 8081. Between them stands the purple orders container. On the far left, a grey shelf labelled Terraform Registry hands a teal box labelled module.pages (hashicorp/dir/template 1.0.2) to the café, and cream pages go from it into each copy. At the front, two pink output tags, menu_url and specials_url, come out of the copies into the root module.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description:
      "The café's root module: the purple orders container in the middle of the floor, with room around it for the web pages.",
  },
  steps: {
    'why-modules': {
      camera: { position: [0, 7, 12], target: [0, 0.8, -1] },
      highlight: ['blueprint'],
      keyTerm: 'Module',
      description:
        "A purple see-through box appears at the back: a module, a folder of Terraform code for one café web page, holding a yellow image and an orange container. It's written once, to be used as many times as the café needs.",
    },
    'write-a-module': {
      camera: { position: [0, 5, 6], target: [0, 1, -3] },
      highlight: ['inputs', 'outputs'],
      keyTerm: 'Inputs and outputs',
      description:
        "Four small purple inputs line up on the module's left: name, port, page and network. Two pink outputs sit on its right: url and container_name. Everything else stays inside the box.",
    },
    'call-a-module': {
      camera: { position: [0, 7, 11], target: [0, 0.6, 0.5] },
      highlight: ['menu-call', 'specials-call'],
      keyTerm: 'Module call',
      description:
        "Two copies rise from the floor in front of the module: module.menu on the left, on port 8080, and module.specials on the right, on port 8081. Same code, different inputs, and each copy's things get their own address.",
    },
    'registry-modules': {
      camera: { position: [-3, 6.5, 10], target: [-2.5, 0.6, 0.5] },
      highlight: ['registry', 'pages'],
      keyTerm: 'Registry module',
      description:
        "A grey shelf on the far left, the Terraform Registry, hands over a teal box: module.pages, hashicorp/dir/template version 1.0.2, downloaded by terraform init. It fills in the café's templates, and a cream page goes into each copy.",
    },
    'module-outputs': {
      camera: { position: [0, 6, 11], target: [0, 0.5, 2] },
      highlight: ['root-outputs'],
      keyTerm: 'Module outputs',
      description:
        'A pink url tag comes out of each copy and moves to the front: module.menu.url and module.specials.url, which the root module passes on as its own outputs, menu_url and specials_url.',
    },
  },
  hotspots: [],
});
