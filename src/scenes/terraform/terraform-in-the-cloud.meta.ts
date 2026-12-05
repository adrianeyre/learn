import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Terraform · Terraform in the Cloud — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'Terraform on a laptop making a private S3 bucket with the menu in it and a DynamoDB table in an AWS Region, then deleting them all',
  fallback: {
    image: '/scenes/terraform-terraform-in-the-cloud.svg',
    alt: 'Three panels. First, "Plan": a purple laptop holding the aws folder\'s code is joined by a key, labelled "signed in", to a grey AWS Region marked eu-west-2. In the Region, see-through outlines show what the plan will make, with a price tag reading "well under 1p". Second, "Apply": the Region now holds a teal S3 bucket with a white menu file inside and an orange "no public access" shield, and a pink DynamoDB table. Each has a small orange tag saying "learn-cafe". Third, "Destroy": the Region is empty, and a tick says "nothing left: aws s3 ls and list-tables are empty".',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0.5, 0.5, 0] },
    description:
      "A purple laptop on the left holds the café's Terraform code. On the right is an empty grey platform: an AWS Region, eu-west-2 in London.",
  },
  steps: {
    'the-cafe-in-aws': {
      camera: { position: [-3, 5, 8], target: [-3.5, 0.8, 0] },
      highlight: ['code'],
      keyTerm: 'Root module',
      description:
        "Four yellow sheets stand on the laptop: the aws folder's code, a project of its own. It describes a bucket, its public access block, the menu file and an orders table.",
    },
    'provider-and-tags': {
      camera: { position: [1, 6, 10], target: [1, 0.5, 0] },
      highlight: ['region', 'provider'],
      keyTerm: 'Region',
      description:
        'A violet provider block joins the code to the Region. It says where to make everything, eu-west-2, and which tags every resource will wear.',
    },
    'sign-in': {
      camera: { position: [-1, 5, 9], target: [-1, 1, 0] },
      highlight: ['key'],
      keyTerm: 'Credentials',
      description:
        "A yellow key appears between the laptop and the Region: your sign-in from the AWS CLI. Without it, Terraform can't ask AWS anything, not even to plan.",
    },
    'plan-and-cost': {
      camera: { position: [3, 5.5, 8.5], target: [3, 0.6, 0] },
      highlight: ['ghost-bucket', 'ghost-table', 'price'],
      keyTerm: 'Plan as a bill',
      description:
        'See-through outlines show what the plan will make in the Region. A small price tag floats beside them: nothing is charged by the hour, so the total is well under a penny.',
    },
    'apply-and-look': {
      camera: { position: [3, 5.5, 8.5], target: [3, 0.6, 0] },
      highlight: ['bucket', 'menu', 'table'],
      keyTerm: 'Apply',
      description:
        'The outlines become real: a teal bucket with the white menu file inside and an orange shield blocking public access, and a pink orders table. Each wears a small orange learn-cafe tag.',
    },
    'clean-up': {
      camera: { position: [1, 6.5, 10.5], target: [1, 0.5, 0] },
      highlight: ['region'],
      keyTerm: 'Destroy',
      description:
        'Everything sinks out of the Region. The platform is empty again, so nothing is left in your account to charge for.',
    },
  },
  hotspots: [],
});
