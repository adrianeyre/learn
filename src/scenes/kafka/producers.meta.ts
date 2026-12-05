import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Producers — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's till sending order records to Kafka, where each record's key chooses its partition",
  fallback: {
    image: '/scenes/kafka-producers.svg',
    alt: 'On the left, the till (a producer) holds a record made of four parts: key "Ali", the order as the value, headers and a timestamp. A solid arrow takes the record through a box labelled "hash of the key" into the orders-placed topic on the right, which has three partitions drawn as rows of record boxes. Partition 0 holds orders keyed Bea, Eli and Dee. Partition 1 holds three records with no key, drawn with dashed outlines and labelled "null", sent together as one sticky batch. Partition 2 holds every order keyed Ali, and Cam. A dotted arrow from partition 2 back to the till is the delivery reply: "partition 2, offset 4".',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0.5, 0.5, 0] },
    description: 'The till on the left, and the orders-placed topic on the right: three long, empty partition lanes.',
  },
  steps: {
    'meet-the-producer': {
      camera: { position: [0, 7, 10], target: [0.5, 0.5, 0] },
      highlight: ['till'],
      keyTerm: 'Producer',
      description:
        'A pink block on the left is the till: the producer. On the right lie three empty lanes, one behind the other: partitions 0, 1 and 2 of the orders-placed topic. Between them stands a small grey block, the hash, that every keyed record passes through.',
    },
    'what-is-a-record': {
      camera: { position: [-3, 4, 6], target: [-3, 1, 0] },
      highlight: ['record'],
      keyTerm: 'Record',
      description:
        'A single record stands in front of the till, built from four stacked layers: a small key block on top, a large value block, a thin headers layer and a thin timestamp layer at the bottom. Everything in it is stored as bytes.',
    },
    'send-from-the-till': {
      camera: { position: [0.5, 6.5, 9], target: [0.5, 0.5, 0] },
      highlight: ['partition-0', 'partition-2', 'receipt'],
      keyTerm: 'Delivery callback',
      description:
        'Six record cubes have left the till in two batches. Four sit at the start of partition 2 (the front lane) and two at the start of partition 0 (the back lane). A small white receipt block sits beside the till: the delivery reply giving each record its partition and offset.',
    },
    'read-the-records': {
      camera: { position: [2, 5, 7.5], target: [1.5, 0.5, 0] },
      highlight: ['partition-0', 'partition-2'],
      keyTerm: 'Console consumer',
      description:
        'A close look along the lanes: the six records sit in order in partitions 0 and 2, each in its own numbered place, its offset. Partition 1, the middle lane, is still empty.',
    },
    'key-chooses-partition': {
      camera: { position: [0, 7, 9.5], target: [0.5, 0.5, 0] },
      highlight: ['hash', 'partition-0', 'partition-2'],
      keyTerm: 'Key → partition',
      description:
        "Three more orders from Ali join the front lane, partition 2, and three from Bea join the back lane, partition 0. Ali's records are tall pink cubes and Bea's are tall teal cubes, so each customer's orders stay together, in order, in one lane. The middle lane is still empty.",
    },
    'no-key': {
      camera: { position: [0.5, 7, 9.5], target: [0.5, 0.5, 0] },
      highlight: ['partition-1', 'partition-2'],
      keyTerm: 'Sticky partitioning',
      description:
        'Six flat grey records with no key arrive in two batches of three. The first three all go into the middle lane, partition 1. The next three all go to the end of the front lane, partition 2. They skip the hash, because there is no key to hash.',
    },
    'console-producer': {
      camera: { position: [-0.5, 7, 10], target: [0.5, 0.5, 0.5] },
      highlight: ['console', 'partition-2'],
      keyTerm: 'Console producer',
      description:
        'A second producer, the violet console producer, appears in front of the till. Its three keyed records, two from Bea and one from Fay, land at the end of the front lane, partition 2, even though the till put Bea in the back lane. The two producers use different hash recipes.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0.5, 0.5, 0] },
      keyTerm: 'Tidy up',
      description: 'Kafka has stopped and its data is deleted. Only the empty floor is left.',
    },
  },
  hotspots: [
    {
      id: 'till',
      label: 'The till (a producer)',
      explanation:
        "The till builds each order as a record, serialises its key and value to bytes, and sends records to Kafka in batches. A delivery callback prints each record's partition and offset.",
      position: [-4.5, 1.4, 0],
    },
    {
      id: 'hash',
      label: 'Hash of the key',
      explanation:
        'The producer hashes the key into a number and divides by the number of partitions. The remainder is the partition, so the same key always lands on the same partition and stays in order.',
      position: [-2.4, 1.2, 0],
    },
    {
      id: 'null-batch',
      label: 'Records with no key',
      explanation:
        'With no key there is nothing to hash, so the producer sticks to one partition for a whole batch, then picks another. Records with no key have no promise about their order.',
      position: [0.2, 0.9, 0],
    },
  ],
});
