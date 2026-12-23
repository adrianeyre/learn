import type { SceneDefinition } from '../lib/scene/types';
import type { SceneId } from './ids';

/**
 * Lazy loaders for every Scene, so Three.js and Scene code download only when
 * a Scene scrolls into view. To add a Scene: create it under `src/scenes/`,
 * add its id to `ids.ts`, and add a loader here.
 */
export const sceneLoaders: Record<SceneId, () => Promise<{ default: SceneDefinition }>> = {
  'docker-why-containers': () => import('./docker/why-containers'),
  'docker-images-and-layers': () => import('./docker/images-and-layers'),
  'docker-writing-a-dockerfile': () => import('./docker/writing-a-dockerfile'),
  'docker-running-containers': () => import('./docker/running-containers'),
  'docker-volumes-and-bind-mounts': () => import('./docker/volumes-and-bind-mounts'),
  'docker-container-networking': () => import('./docker/container-networking'),
  'docker-docker-compose': () => import('./docker/docker-compose'),
  'docker-registries-and-tags': () => import('./docker/registries-and-tags'),
  'docker-multi-stage-builds-and-image-size': () => import('./docker/multi-stage-builds-and-image-size'),
  'docker-container-security-basics': () => import('./docker/container-security-basics'),
  'git-what-is-version-control': () => import('./git/what-is-version-control'),
  'git-commits-and-the-three-areas': () => import('./git/commits-and-the-three-areas'),
  'git-branches': () => import('./git/branches'),
  'git-merging': () => import('./git/merging'),
  'git-rebasing': () => import('./git/rebasing'),
  'git-resolving-conflicts': () => import('./git/resolving-conflicts'),
  'git-remotes-push-pull-and-fetch': () => import('./git/remotes-push-pull-and-fetch'),
  'git-undoing-things': () => import('./git/undoing-things'),
  'git-history-and-investigation': () => import('./git/history-and-investigation'),
  'git-pull-requests-and-collaboration': () => import('./git/pull-requests-and-collaboration'),
  'kubernetes-fundamentals-containers-in-5-minutes': () => import('./kubernetes-fundamentals/containers-in-5-minutes'),
  'kubernetes-fundamentals-what-is-kubernetes': () => import('./kubernetes-fundamentals/what-is-kubernetes'),
  'kubernetes-fundamentals-cluster-anatomy': () => import('./kubernetes-fundamentals/cluster-anatomy'),
  'kubernetes-fundamentals-pods': () => import('./kubernetes-fundamentals/pods'),
  'kubernetes-fundamentals-deployments-and-replicasets': () =>
    import('./kubernetes-fundamentals/deployments-and-replicasets'),
  'kubernetes-fundamentals-services-and-networking': () => import('./kubernetes-fundamentals/services-and-networking'),
  'kubernetes-fundamentals-configmaps-and-secrets': () => import('./kubernetes-fundamentals/configmaps-and-secrets'),
  'kubernetes-fundamentals-storage': () => import('./kubernetes-fundamentals/storage'),
  'kubernetes-fundamentals-ingress': () => import('./kubernetes-fundamentals/ingress'),
  'kubernetes-fundamentals-scaling-and-self-healing': () =>
    import('./kubernetes-fundamentals/scaling-and-self-healing'),
  'kubernetes-cloud-managed-kubernetes-explained': () => import('./kubernetes-cloud/managed-kubernetes-explained'),
  'kubernetes-cloud-comparing-gke-eks-and-aks': () => import('./kubernetes-cloud/comparing-gke-eks-and-aks'),
  'kubernetes-cloud-container-registries': () => import('./kubernetes-cloud/container-registries'),
  'kubernetes-cloud-cloud-identity-and-access': () => import('./kubernetes-cloud/cloud-identity-and-access'),
  'kubernetes-cloud-deploying-to-gke': () => import('./kubernetes-cloud/deploying-to-gke'),
  'kubernetes-cloud-deploying-to-eks': () => import('./kubernetes-cloud/deploying-to-eks'),
  'kubernetes-cloud-deploying-to-aks': () => import('./kubernetes-cloud/deploying-to-aks'),
  'kubernetes-cloud-cloud-load-balancers-and-ingress': () =>
    import('./kubernetes-cloud/cloud-load-balancers-and-ingress'),
  'kafka-event-streaming-explained': () => import('./kafka/event-streaming-explained'),
  'kafka-topics-partitions-and-offsets': () => import('./kafka/topics-partitions-and-offsets'),
  'kafka-brokers-and-clusters': () => import('./kafka/brokers-and-clusters'),
  'kafka-replication-and-fault-tolerance': () => import('./kafka/replication-and-fault-tolerance'),
  'kafka-delivery-guarantees': () => import('./kafka/delivery-guarantees'),
  'kafka-schemas-and-serialisation': () => import('./kafka/schemas-and-serialisation'),
  'kafka-producers': () => import('./kafka/producers'),
  'kafka-consumers-and-consumer-groups': () => import('./kafka/consumers-and-consumer-groups'),
  'kafka-kafka-connect': () => import('./kafka/kafka-connect'),
  'kafka-stream-processing': () => import('./kafka/stream-processing'),
  'kafka-managed-kafka-in-the-cloud': () => import('./kafka/managed-kafka-in-the-cloud'),
  'solid-why-design-principles-matter': () => import('./solid/why-design-principles-matter'),
  'solid-single-responsibility': () => import('./solid/single-responsibility'),
  'solid-open-closed': () => import('./solid/open-closed'),
  'solid-liskov-substitution': () => import('./solid/liskov-substitution'),
  'solid-interface-segregation': () => import('./solid/interface-segregation'),
  'solid-dependency-inversion': () => import('./solid/dependency-inversion'),
  'solid-refactoring-with-solid': () => import('./solid/refactoring-with-solid'),
  'solid-when-not-to-use-solid': () => import('./solid/when-not-to-use-solid'),
  'event-driven-architecture-event-driven-architecture-explained': () =>
    import('./event-driven-architecture/event-driven-architecture-explained'),
  'event-driven-architecture-events-commands-and-messages': () =>
    import('./event-driven-architecture/events-commands-and-messages'),
  'event-driven-architecture-publish-subscribe-vs-queues': () =>
    import('./event-driven-architecture/publish-subscribe-vs-queues'),
  'event-driven-architecture-event-notification-vs-event-carried-state-transfer': () =>
    import('./event-driven-architecture/event-notification-vs-event-carried-state-transfer'),
  'event-driven-architecture-choreography-vs-orchestration': () =>
    import('./event-driven-architecture/choreography-vs-orchestration'),
  'event-driven-architecture-event-sourcing': () => import('./event-driven-architecture/event-sourcing'),
  'event-driven-architecture-cqrs': () => import('./event-driven-architecture/cqrs'),
  'event-driven-architecture-idempotency-ordering-and-delivery': () =>
    import('./event-driven-architecture/idempotency-ordering-and-delivery'),
  'event-driven-architecture-event-schemas-and-versioning': () =>
    import('./event-driven-architecture/event-schemas-and-versioning'),
  'event-driven-architecture-observing-and-debugging-event-driven-systems': () =>
    import('./event-driven-architecture/observing-and-debugging-event-driven-systems'),
  'event-driven-architecture-eda-on-a-real-broker': () => import('./event-driven-architecture/eda-on-a-real-broker'),
  'tdd-why-test-first': () => import('./tdd/why-test-first'),
  'tdd-red-green-refactor': () => import('./tdd/red-green-refactor'),
  'tdd-your-first-failing-test': () => import('./tdd/your-first-failing-test'),
  'tdd-small-steps-and-triangulation': () => import('./tdd/small-steps-and-triangulation'),
  'tdd-naming-tests-and-arrange-act-assert': () => import('./tdd/naming-tests-and-arrange-act-assert'),
  'tdd-test-doubles-stubs-mocks-and-fakes': () => import('./tdd/test-doubles-stubs-mocks-and-fakes'),
  'tdd-testing-at-the-edges-time-randomness-and-files': () =>
    import('./tdd/testing-at-the-edges-time-randomness-and-files'),
  'tdd-test-driving-a-bug-fix': () => import('./tdd/test-driving-a-bug-fix'),
  'tdd-outside-in-tdd': () => import('./tdd/outside-in-tdd'),
  'tdd-when-tdd-is-hard-and-what-to-do': () => import('./tdd/when-tdd-is-hard-and-what-to-do'),
  'becoming-a-manager-from-doer-to-manager': () => import('./becoming-a-manager/from-doer-to-manager'),
  'becoming-a-manager-delegating-well': () => import('./becoming-a-manager/delegating-well'),
  'becoming-a-manager-prioritising-and-saying-no': () => import('./becoming-a-manager/prioritising-and-saying-no'),
  'ddd-what-ddd-is-for': () => import('./ddd/what-ddd-is-for'),
  'ddd-ubiquitous-language': () => import('./ddd/ubiquitous-language'),
  'ddd-bounded-contexts-and-context-maps': () => import('./ddd/bounded-contexts-and-context-maps'),
  'ddd-entities-and-value-objects': () => import('./ddd/entities-and-value-objects'),
  'ddd-aggregates-and-invariants': () => import('./ddd/aggregates-and-invariants'),
  'ddd-repositories-and-domain-services': () => import('./ddd/repositories-and-domain-services'),
  'ddd-domain-events': () => import('./ddd/domain-events'),
  'ddd-hexagonal-architecture-ports-and-adapters': () => import('./ddd/hexagonal-architecture-ports-and-adapters'),
  'ddd-anti-corruption-layers': () => import('./ddd/anti-corruption-layers'),
  'ddd-when-ddd-is-overkill': () => import('./ddd/when-ddd-is-overkill'),
  'design-patterns-what-patterns-are-and-aren-t': () => import('./design-patterns/what-patterns-are-and-aren-t'),
  'design-patterns-strategy': () => import('./design-patterns/strategy'),
  'design-patterns-observer': () => import('./design-patterns/observer'),
  'design-patterns-decorator': () => import('./design-patterns/decorator'),
  'design-patterns-adapter': () => import('./design-patterns/adapter'),
  'design-patterns-factory': () => import('./design-patterns/factory'),
  'design-patterns-command': () => import('./design-patterns/command'),
  'design-patterns-state': () => import('./design-patterns/state'),
  'design-patterns-patterns-the-pythonic-way': () => import('./design-patterns/patterns-the-pythonic-way'),
  'design-patterns-choosing-a-pattern-and-avoiding-pattern-overload': () =>
    import('./design-patterns/choosing-a-pattern-and-avoiding-pattern-overload'),
  'mentoring-and-growing-people-mentor-coach-or-sponsor': () =>
    import('./mentoring-and-growing-people/mentor-coach-or-sponsor'),
  'mentoring-and-growing-people-listening-and-asking-great-questions': () =>
    import('./mentoring-and-growing-people/listening-and-asking-great-questions'),
  'mentoring-and-growing-people-building-a-growth-plan': () =>
    import('./mentoring-and-growing-people/building-a-growth-plan'),
  'api-design-what-makes-a-good-api': () => import('./api-design/what-makes-a-good-api'),
  'api-design-resources-and-urls': () => import('./api-design/resources-and-urls'),
  'api-design-http-methods-and-status-codes': () => import('./api-design/http-methods-and-status-codes'),
  'api-design-request-and-response-shapes': () => import('./api-design/request-and-response-shapes'),
  'api-design-errors-that-help': () => import('./api-design/errors-that-help'),
  'api-design-pagination-filtering-and-sorting': () => import('./api-design/pagination-filtering-and-sorting'),
  'api-design-idempotency-and-safe-retries': () => import('./api-design/idempotency-and-safe-retries'),
  'api-design-versioning-and-breaking-changes': () => import('./api-design/versioning-and-breaking-changes'),
  'api-design-contracts-with-openapi': () => import('./api-design/contracts-with-openapi'),
  'api-design-choosing-an-api-style': () => import('./api-design/choosing-an-api-style'),
  'terraform-what-is-infrastructure-as-code': () => import('./terraform/what-is-infrastructure-as-code'),
  'terraform-providers-resources-state': () => import('./terraform/providers-resources-state'),
  'terraform-plan-apply': () => import('./terraform/plan-apply'),
  'command-line-what-is-the-shell': () => import('./command-line/what-is-the-shell'),
  'command-line-finding-your-way': () => import('./command-line/finding-your-way'),
  'command-line-files-folders': () => import('./command-line/files-folders'),
  'command-line-environment-variables-path': () => import('./command-line/environment-variables-path'),
  'command-line-your-first-shell-script': () => import('./command-line/your-first-shell-script'),
  'command-line-reading-files': () => import('./command-line/reading-files'),
  'command-line-pipes-redirection': () => import('./command-line/pipes-redirection'),
  'command-line-searching': () => import('./command-line/searching'),
  'command-line-text-tools': () => import('./command-line/text-tools'),
  'command-line-permissions-ownership': () => import('./command-line/permissions-ownership'),
  'command-line-processes-jobs': () => import('./command-line/processes-jobs'),
  'networking-for-developers-firewalls-nat': () => import('./networking-for-developers/firewalls-nat'),
  'networking-for-developers-debugging-connections': () => import('./networking-for-developers/debugging-connections'),
  'networking-for-developers-dns': () => import('./networking-for-developers/dns'),
  'networking-for-developers-http-over-the-wire': () => import('./networking-for-developers/http-over-the-wire'),
  'networking-for-developers-tls-https': () => import('./networking-for-developers/tls-https'),
  'difficult-conversations-why-conversations-get-difficult': () =>
    import('./difficult-conversations/why-conversations-get-difficult'),
  'difficult-conversations-preparing-for-a-hard-conversation': () =>
    import('./difficult-conversations/preparing-for-a-hard-conversation'),
  'difficult-conversations-delivering-bad-news': () => import('./difficult-conversations/delivering-bad-news'),
  'managing-performance-what-good-performance-looks-like': () =>
    import('./managing-performance/what-good-performance-looks-like'),
  'managing-performance-cant-or-wont-finding-the-cause': () =>
    import('./managing-performance/cant-or-wont-finding-the-cause'),
  'managing-performance-ratings-and-calibration': () => import('./managing-performance/ratings-and-calibration'),
  'hiring-and-onboarding-structured-interview-questions': () =>
    import('./hiring-and-onboarding/structured-interview-questions'),
  'hiring-and-onboarding-making-the-decision': () => import('./hiring-and-onboarding/making-the-decision'),
  'hiring-and-onboarding-the-first-two-weeks': () => import('./hiring-and-onboarding/the-first-two-weeks'),
  'running-great-meetings-facilitating-the-room': () => import('./running-great-meetings/facilitating-the-room'),
  'running-great-meetings-making-decisions-in-meetings': () =>
    import('./running-great-meetings/making-decisions-in-meetings'),
  'running-great-meetings-running-a-retrospective': () => import('./running-great-meetings/running-a-retrospective'),
  'making-good-decisions-why-decisions-get-stuck': () => import('./making-good-decisions/why-decisions-get-stuck'),
  'making-good-decisions-one-way-and-two-way-doors': () => import('./making-good-decisions/one-way-and-two-way-doors'),
  'making-good-decisions-who-decides': () => import('./making-good-decisions/who-decides'),
  'communicating-clearly-why-messages-go-wrong': () => import('./communicating-clearly/why-messages-go-wrong'),
  'communicating-clearly-point-first': () => import('./communicating-clearly/point-first'),
  'communicating-clearly-writing-plainly': () => import('./communicating-clearly/writing-plainly'),
  'setting-direction-direction-before-plans': () => import('./setting-direction/direction-before-plans'),
  'setting-direction-a-vision-people-can-picture': () => import('./setting-direction/a-vision-people-can-picture'),
  'setting-direction-diagnosing-the-challenge': () => import('./setting-direction/diagnosing-the-challenge'),
  'leading-leaders-from-team-lead-to-leader-of-leads': () =>
    import('./leading-leaders/from-team-lead-to-leader-of-leads'),
  'leading-leaders-helping-a-new-lead-start-well': () => import('./leading-leaders/helping-a-new-lead-start-well'),
  'leading-leaders-handing-over-a-whole-area': () => import('./leading-leaders/handing-over-a-whole-area'),
  'building-high-performing-teams-what-makes-a-team-work': () =>
    import('./building-high-performing-teams/what-makes-a-team-work'),
  'building-high-performing-teams-psychological-safety': () =>
    import('./building-high-performing-teams/psychological-safety'),
  'building-high-performing-teams-how-teams-grow': () => import('./building-high-performing-teams/how-teams-grow'),
  'leading-through-change-why-change-is-hard': () => import('./leading-through-change/why-change-is-hard'),
  'leading-through-change-the-change-curve': () => import('./leading-through-change/the-change-curve'),
  'leading-through-change-making-change-stick': () => import('./leading-through-change/making-change-stick'),
  'influencing-and-stakeholder-management-mapping-your-stakeholders': () =>
    import('./influencing-and-stakeholder-management/mapping-your-stakeholders'),
  'influencing-and-stakeholder-management-negotiating': () =>
    import('./influencing-and-stakeholder-management/negotiating'),
  'influencing-and-stakeholder-management-presenting-to-senior-people': () =>
    import('./influencing-and-stakeholder-management/presenting-to-senior-people'),
  'wellbeing-and-resilience-why-wellbeing-is-part-of-the-job': () =>
    import('./wellbeing-and-resilience/why-wellbeing-is-part-of-the-job'),
  'wellbeing-and-resilience-burnout': () => import('./wellbeing-and-resilience/burnout'),
  'wellbeing-and-resilience-building-team-resilience': () =>
    import('./wellbeing-and-resilience/building-team-resilience'),
  'planning-and-delivering-work-agreeing-why-and-what-done-means': () =>
    import('./planning-and-delivering-work/agreeing-why-and-what-done-means'),
  'planning-and-delivering-work-estimating-honestly': () =>
    import('./planning-and-delivering-work/estimating-honestly'),
  'planning-and-delivering-work-a-plan-people-can-see': () =>
    import('./planning-and-delivering-work/a-plan-people-can-see'),
  'money-and-metrics-for-managers-how-the-cafe-makes-money': () =>
    import('./money-and-metrics-for-managers/how-the-cafe-makes-money'),
  'money-and-metrics-for-managers-reading-a-profit-and-loss': () =>
    import('./money-and-metrics-for-managers/reading-a-profit-and-loss'),
  'money-and-metrics-for-managers-costs-margins-and-break-even': () =>
    import('./money-and-metrics-for-managers/costs-margins-and-break-even'),
  'secure-coding-thinking-like-an-attacker': () => import('./secure-coding/thinking-like-an-attacker'),
  'secure-coding-never-trust-input': () => import('./secure-coding/never-trust-input'),
  'secure-coding-injection': () => import('./secure-coding/injection'),
  'secure-coding-passwords-and-authentication': () => import('./secure-coding/passwords-and-authentication'),
  'secure-coding-access-control': () => import('./secure-coding/access-control'),
  'secure-coding-secrets-and-configuration': () => import('./secure-coding/secrets-and-configuration'),
  'secure-coding-cross-site-scripting-and-output-encoding': () =>
    import('./secure-coding/cross-site-scripting-and-output-encoding'),
  'secure-coding-rate-limits-and-abuse': () => import('./secure-coding/rate-limits-and-abuse'),
  'secure-coding-dependencies-and-supply-chain': () => import('./secure-coding/dependencies-and-supply-chain'),
  'secure-coding-secure-by-default': () => import('./secure-coding/secure-by-default'),
  'data-structures-and-algorithms-searching-and-sorting': () =>
    import('./data-structures-and-algorithms/searching-and-sorting'),
  'data-structures-and-algorithms-why-data-structures-matter': () =>
    import('./data-structures-and-algorithms/why-data-structures-matter'),
  'data-structures-and-algorithms-big-o-in-plain-english': () =>
    import('./data-structures-and-algorithms/big-o-in-plain-english'),
  'data-structures-and-algorithms-stacks-and-queues': () =>
    import('./data-structures-and-algorithms/stacks-and-queues'),
  'data-structures-and-algorithms-recursion': () => import('./data-structures-and-algorithms/recursion'),
  'networking-for-developers-proxies-reverse-proxies': () =>
    import('./networking-for-developers/proxies-reverse-proxies'),
  'networking-for-developers-load-balancers': () => import('./networking-for-developers/load-balancers'),
  'networking-for-developers-how-networks-fit-together': () =>
    import('./networking-for-developers/how-networks-fit-together'),
  'networking-for-developers-ip-addresses-subnets': () => import('./networking-for-developers/ip-addresses-subnets'),
  'networking-for-developers-tcp-udp-ports': () => import('./networking-for-developers/tcp-udp-ports'),
  'http-and-curl-how-the-web-talks': () => import('./http-and-curl/how-the-web-talks'),
  'http-and-curl-anatomy-of-an-http-request': () => import('./http-and-curl/anatomy-of-an-http-request'),
  'http-and-curl-methods-status-codes': () => import('./http-and-curl/methods-status-codes'),
  'http-and-curl-headers-content-types': () => import('./http-and-curl/headers-content-types'),
  'software-architecture-styles-what-is-software-architecture': () =>
    import('./software-architecture-styles/what-is-software-architecture'),
  'software-architecture-styles-quality-attributes-and-trade-offs': () =>
    import('./software-architecture-styles/quality-attributes-and-trade-offs'),
  'software-architecture-styles-layered-architecture': () =>
    import('./software-architecture-styles/layered-architecture'),
  'software-architecture-styles-the-monolith': () => import('./software-architecture-styles/the-monolith'),
  'software-architecture-styles-the-modular-monolith': () =>
    import('./software-architecture-styles/the-modular-monolith'),
  'software-architecture-styles-microservices': () => import('./software-architecture-styles/microservices'),
  'software-architecture-styles-how-services-talk': () => import('./software-architecture-styles/how-services-talk'),
  'software-architecture-styles-data-ownership-and-splitting-a-database': () =>
    import('./software-architecture-styles/data-ownership-and-splitting-a-database'),
  'software-architecture-styles-evolving-an-architecture': () =>
    import('./software-architecture-styles/evolving-an-architecture'),
  'software-architecture-styles-recording-decisions-adrs-and-c4-diagrams': () =>
    import('./software-architecture-styles/recording-decisions-adrs-and-c4-diagrams'),
  'terraform-terraform-in-ci-cd': () => import('./terraform/terraform-in-ci-cd'),
  'terraform-drift-import-refactoring': () => import('./terraform/drift-import-refactoring'),
  'terraform-variables-outputs-locals': () => import('./terraform/variables-outputs-locals'),
  'terraform-data-sources-dependencies': () => import('./terraform/data-sources-dependencies'),
  'terraform-modules': () => import('./terraform/modules'),
  'terraform-remote-state-locking': () => import('./terraform/remote-state-locking'),
  'terraform-terraform-in-the-cloud': () => import('./terraform/terraform-in-the-cloud'),
  'terraform-workspaces-environments': () => import('./terraform/workspaces-environments'),
  'aws-cdk-what-is-the-aws-cdk': () => import('./aws-cdk/what-is-the-aws-cdk'),
  'aws-cdk-apps-stacks-constructs': () => import('./aws-cdk/apps-stacks-constructs'),
  'aws-cdk-cdk-in-ci-cd': () => import('./aws-cdk/cdk-in-ci-cd'),
  'aws-cdk-refactoring-importing': () => import('./aws-cdk/refactoring-importing'),
  'aws-cdk-the-cafe-in-the-cloud': () => import('./aws-cdk/the-cafe-in-the-cloud'),
  'data-structures-and-algorithms-lists-and-arrays': () => import('./data-structures-and-algorithms/lists-and-arrays'),
  'data-structures-and-algorithms-dictionaries-sets-and-hashing': () =>
    import('./data-structures-and-algorithms/dictionaries-sets-and-hashing'),
  'observability-alerts-that-matter': () => import('./observability/alerts-that-matter'),
  'observability-debugging-production-with-telemetry': () =>
    import('./observability/debugging-production-with-telemetry'),
  'observability-following-a-request-across-services': () =>
    import('./observability/following-a-request-across-services'),
  'observability-opentelemetry': () => import('./observability/opentelemetry'),
  'observability-what-to-measure': () => import('./observability/what-to-measure'),
  'observability-traces-and-spans': () => import('./observability/traces-and-spans'),
  'observability-why-observability': () => import('./observability/why-observability'),
  'observability-logs-that-help': () => import('./observability/logs-that-help'),
  'observability-log-context-and-correlation-ids': () => import('./observability/log-context-and-correlation-ids'),
  'observability-metrics': () => import('./observability/metrics'),
  'data-structures-and-algorithms-choosing-the-right-structure': () =>
    import('./data-structures-and-algorithms/choosing-the-right-structure'),
  'http-and-curl-cors': () => import('./http-and-curl/cors'),
  'http-and-curl-authentication-on-the-wire': () => import('./http-and-curl/authentication-on-the-wire'),
  'http-and-curl-cookies-sessions': () => import('./http-and-curl/cookies-sessions'),
  'http-and-curl-caching-conditional-requests': () => import('./http-and-curl/caching-conditional-requests'),
  'data-structures-and-algorithms-trees': () => import('./data-structures-and-algorithms/trees'),
  'data-structures-and-algorithms-graphs': () => import('./data-structures-and-algorithms/graphs'),
  'http-and-curl-curl-in-depth': () => import('./http-and-curl/curl-in-depth'),
  'http-and-curl-calling-apis-from-the-shell': () => import('./http-and-curl/calling-apis-from-the-shell'),
  'nginx-and-https-what-nginx-does': () => import('./nginx-and-https/what-nginx-does'),
  'nginx-and-https-serving-static-files': () => import('./nginx-and-https/serving-static-files'),
  'nginx-and-https-reverse-proxying-the-sample-app': () => import('./nginx-and-https/reverse-proxying-the-sample-app'),
  'nginx-and-https-location-blocks-routing': () => import('./nginx-and-https/location-blocks-routing'),
  'nginx-and-https-https-with-your-own-certificate': () => import('./nginx-and-https/https-with-your-own-certificate'),
  'nginx-and-https-real-certificates-lets-encrypt-acme': () =>
    import('./nginx-and-https/real-certificates-lets-encrypt-acme'),
  'nginx-and-https-load-balancing-health-checks': () => import('./nginx-and-https/load-balancing-health-checks'),
  'nginx-and-https-caching-compression': () => import('./nginx-and-https/caching-compression'),
  'nginx-and-https-rate-limits-security-headers': () => import('./nginx-and-https/rate-limits-security-headers'),
  'nginx-and-https-logs-troubleshooting': () => import('./nginx-and-https/logs-troubleshooting'),
  'sql-and-postgresql-why-databases': () => import('./sql-and-postgresql/why-databases'),
  'sql-and-postgresql-tables-rows-types': () => import('./sql-and-postgresql/tables-rows-types'),
  'databases-and-data-modelling-why-databases': () => import('./databases-and-data-modelling/why-databases'),
  'databases-and-data-modelling-tables-rows-and-keys': () =>
    import('./databases-and-data-modelling/tables-rows-and-keys'),
  'clean-code-why-readability-matters': () => import('./clean-code/why-readability-matters'),
  'clean-code-names-that-explain': () => import('./clean-code/names-that-explain'),
  'debugging-and-troubleshooting-a-debugging-mindset': () =>
    import('./debugging-and-troubleshooting/a-debugging-mindset'),
  'debugging-and-troubleshooting-reading-error-messages-and-stack-traces': () =>
    import('./debugging-and-troubleshooting/reading-error-messages-and-stack-traces'),
  'sql-and-postgresql-changing-data': () => import('./sql-and-postgresql/changing-data'),
  'sql-and-postgresql-users-roles-permissions': () => import('./sql-and-postgresql/users-roles-permissions'),
  'sql-and-postgresql-joins': () => import('./sql-and-postgresql/joins'),
  'sql-and-postgresql-grouping-aggregates': () => import('./sql-and-postgresql/grouping-aggregates'),
  'sql-and-postgresql-querying-with-select': () => import('./sql-and-postgresql/querying-with-select'),
  'sql-and-postgresql-filtering-sorting-limiting': () => import('./sql-and-postgresql/filtering-sorting-limiting'),
  'sql-and-postgresql-backup-restore': () => import('./sql-and-postgresql/backup-restore'),
  'sql-and-postgresql-explain-indexes-in-postgresql': () =>
    import('./sql-and-postgresql/explain-indexes-in-postgresql'),
  'databases-and-data-modelling-transactions-and-acid': () =>
    import('./databases-and-data-modelling/transactions-and-acid'),
  'databases-and-data-modelling-isolation-and-lost-updates': () =>
    import('./databases-and-data-modelling/isolation-and-lost-updates'),
  'clean-code-small-focused-functions': () => import('./clean-code/small-focused-functions'),
  'clean-code-comments-docstrings-and-self-explaining-code': () =>
    import('./clean-code/comments-docstrings-and-self-explaining-code'),
  'clean-code-formatting-and-linters': () => import('./clean-code/formatting-and-linters'),
  'clean-code-type-hints-for-readers': () => import('./clean-code/type-hints-for-readers'),
  'clean-code-handling-errors-cleanly': () => import('./clean-code/handling-errors-cleanly'),
  'clean-code-spotting-code-smells': () => import('./clean-code/spotting-code-smells'),
  'debugging-and-troubleshooting-reproducing-the-bug': () =>
    import('./debugging-and-troubleshooting/reproducing-the-bug'),
  'debugging-and-troubleshooting-print-debugging-and-logging': () =>
    import('./debugging-and-troubleshooting/print-debugging-and-logging'),
  'sql-and-postgresql-jsonb-full-text-search': () => import('./sql-and-postgresql/jsonb-full-text-search'),
  'databases-and-data-modelling-modelling-the-cafe': () => import('./databases-and-data-modelling/modelling-the-cafe'),
  'databases-and-data-modelling-querying-with-sql': () => import('./databases-and-data-modelling/querying-with-sql'),
  'databases-and-data-modelling-normalisation': () => import('./databases-and-data-modelling/normalisation'),
  'databases-and-data-modelling-indexes': () => import('./databases-and-data-modelling/indexes'),
  'debugging-and-troubleshooting-finding-the-commit-with-git-bisect': () =>
    import('./debugging-and-troubleshooting/finding-the-commit-with-git-bisect'),
  'debugging-and-troubleshooting-bugs-that-hide': () => import('./debugging-and-troubleshooting/bugs-that-hide'),
  'debugging-and-troubleshooting-debugging-code-you-didnt-write': () =>
    import('./debugging-and-troubleshooting/debugging-code-you-didnt-write'),
  'debugging-and-troubleshooting-after-the-fix': () => import('./debugging-and-troubleshooting/after-the-fix'),
  'debugging-and-troubleshooting-stepping-through-with-pdb': () =>
    import('./debugging-and-troubleshooting/stepping-through-with-pdb'),
  'debugging-and-troubleshooting-narrowing-it-down': () => import('./debugging-and-troubleshooting/narrowing-it-down'),
  'databases-and-data-modelling-migrations': () => import('./databases-and-data-modelling/migrations'),
  'databases-and-data-modelling-sql-or-nosql': () => import('./databases-and-data-modelling/sql-or-nosql'),
  'clean-code-keep-it-simple': () => import('./clean-code/keep-it-simple'),
  'clean-code-code-thats-easy-to-review': () => import('./clean-code/code-thats-easy-to-review'),
  'redis-and-caching-why-cache': () => import('./redis-and-caching/why-cache'),
  'redis-and-caching-redis-basics': () => import('./redis-and-caching/redis-basics'),
  'functional-programming-concepts-what-is-functional-programming': () =>
    import('./functional-programming-concepts/what-is-functional-programming'),
  'functional-programming-concepts-pure-functions': () => import('./functional-programming-concepts/pure-functions'),
  'concurrency-and-async-why-concurrency': () => import('./concurrency-and-async/why-concurrency'),
  'concurrency-and-async-threads': () => import('./concurrency-and-async/threads'),
  'monitoring-with-prometheus-and-grafana-from-principles-to-a-stack': () =>
    import('./monitoring-with-prometheus-and-grafana/from-principles-to-a-stack'),
  'monitoring-with-prometheus-and-grafana-collecting-logs-with-loki': () =>
    import('./monitoring-with-prometheus-and-grafana/collecting-logs-with-loki'),
  'ci-cd-with-github-actions-what-is-ci-cd': () => import('./ci-cd-with-github-actions/what-is-ci-cd'),
  'ci-cd-with-github-actions-workflows-jobs-steps': () => import('./ci-cd-with-github-actions/workflows-jobs-steps'),
  'helm-and-gitops-why-package-kubernetes-apps': () => import('./helm-and-gitops/why-package-kubernetes-apps'),
  'helm-and-gitops-charts-releases-repositories': () => import('./helm-and-gitops/charts-releases-repositories'),
  'functional-programming-concepts-immutability': () => import('./functional-programming-concepts/immutability'),
  'functional-programming-concepts-functions-as-values': () =>
    import('./functional-programming-concepts/functions-as-values'),
  'functional-programming-concepts-higher-order-functions': () =>
    import('./functional-programming-concepts/higher-order-functions'),
  'functional-programming-concepts-comprehensions-and-generators': () =>
    import('./functional-programming-concepts/comprehensions-and-generators'),
  'functional-programming-concepts-closures-and-partial-application': () =>
    import('./functional-programming-concepts/closures-and-partial-application'),
  'functional-programming-concepts-composition-and-pipelines': () =>
    import('./functional-programming-concepts/composition-and-pipelines'),
  'redis-and-caching-cache-invalidation': () => import('./redis-and-caching/cache-invalidation'),
  'redis-and-caching-pub-sub-streams': () => import('./redis-and-caching/pub-sub-streams'),
  'redis-and-caching-rate-limiting-counters': () => import('./redis-and-caching/rate-limiting-counters'),
  'functional-programming-concepts-lazy-evaluation-with-itertools': () =>
    import('./functional-programming-concepts/lazy-evaluation-with-itertools'),
  'functional-programming-concepts-functional-core-imperative-shell': () =>
    import('./functional-programming-concepts/functional-core-imperative-shell'),
  'redis-and-caching-data-types': () => import('./redis-and-caching/data-types'),
  'redis-and-caching-expiry-eviction': () => import('./redis-and-caching/expiry-eviction'),
  'redis-and-caching-caching-patterns': () => import('./redis-and-caching/caching-patterns'),
  'concurrency-and-async-race-conditions': () => import('./concurrency-and-async/race-conditions'),
  'concurrency-and-async-locks-and-deadlocks': () => import('./concurrency-and-async/locks-and-deadlocks'),
  'concurrency-and-async-producers-consumers-and-queues': () =>
    import('./concurrency-and-async/producers-consumers-and-queues'),
  'redis-and-caching-persistence-durability': () => import('./redis-and-caching/persistence-durability'),
  'redis-and-caching-redis-in-production': () => import('./redis-and-caching/redis-in-production'),
  'concurrency-and-async-processes-and-the-gil': () => import('./concurrency-and-async/processes-and-the-gil'),
  'concurrency-and-async-executors-with-concurrent-futures': () =>
    import('./concurrency-and-async/executors-with-concurrent-futures'),
  'concurrency-and-async-async-and-await': () => import('./concurrency-and-async/async-and-await'),
  'monitoring-with-prometheus-and-grafana-metrics-prometheus': () =>
    import('./monitoring-with-prometheus-and-grafana/metrics-prometheus'),
  'monitoring-with-prometheus-and-grafana-promql-basics': () =>
    import('./monitoring-with-prometheus-and-grafana/promql-basics'),
  'monitoring-with-prometheus-and-grafana-dashboards-with-grafana': () =>
    import('./monitoring-with-prometheus-and-grafana/dashboards-with-grafana'),
  'concurrency-and-async-async-in-practice': () => import('./concurrency-and-async/async-in-practice'),
  'concurrency-and-async-choosing-a-concurrency-model': () =>
    import('./concurrency-and-async/choosing-a-concurrency-model'),
  'monitoring-with-prometheus-and-grafana-alerting-with-alertmanager': () =>
    import('./monitoring-with-prometheus-and-grafana/alerting-with-alertmanager'),
  'monitoring-with-prometheus-and-grafana-traces-with-tempo': () =>
    import('./monitoring-with-prometheus-and-grafana/traces-with-tempo'),
  'monitoring-with-prometheus-and-grafana-the-opentelemetry-collector': () =>
    import('./monitoring-with-prometheus-and-grafana/the-opentelemetry-collector'),
  'ci-cd-with-github-actions-triggers-events': () => import('./ci-cd-with-github-actions/triggers-events'),
  'ci-cd-with-github-actions-running-tests-on-every-push': () =>
    import('./ci-cd-with-github-actions/running-tests-on-every-push'),
  'ci-cd-with-github-actions-matrix-builds-caching': () => import('./ci-cd-with-github-actions/matrix-builds-caching'),
  'monitoring-with-prometheus-and-grafana-the-stack-on-kubernetes': () =>
    import('./monitoring-with-prometheus-and-grafana/the-stack-on-kubernetes'),
  'monitoring-with-prometheus-and-grafana-slos-burn-rate-alerts-in-practice': () =>
    import('./monitoring-with-prometheus-and-grafana/slos-burn-rate-alerts-in-practice'),
  'helm-and-gitops-installing-upgrading-releases': () => import('./helm-and-gitops/installing-upgrading-releases'),
  'helm-and-gitops-writing-your-first-chart': () => import('./helm-and-gitops/writing-your-first-chart'),
  'helm-and-gitops-templates-values': () => import('./helm-and-gitops/templates-values'),
  'ci-cd-with-github-actions-secrets-variables': () => import('./ci-cd-with-github-actions/secrets-variables'),
  'ci-cd-with-github-actions-building-pushing-a-docker-image': () =>
    import('./ci-cd-with-github-actions/building-pushing-a-docker-image'),
  'ci-cd-with-github-actions-artifacts-reusable-workflows': () =>
    import('./ci-cd-with-github-actions/artifacts-reusable-workflows'),
  'ci-cd-with-github-actions-environments-approvals-deployments': () =>
    import('./ci-cd-with-github-actions/environments-approvals-deployments'),
  'ci-cd-with-github-actions-securing-your-pipelines': () =>
    import('./ci-cd-with-github-actions/securing-your-pipelines'),
  'helm-and-gitops-dependencies-hooks': () => import('./helm-and-gitops/dependencies-hooks'),
  'helm-and-gitops-what-is-gitops': () => import('./helm-and-gitops/what-is-gitops'),
  'helm-and-gitops-argo-cd-basics': () => import('./helm-and-gitops/argo-cd-basics'),
  'helm-and-gitops-promoting-between-environments': () => import('./helm-and-gitops/promoting-between-environments'),
  'helm-and-gitops-rollbacks-drift': () => import('./helm-and-gitops/rollbacks-drift'),
  'oop-what-is-object-oriented-programming': () => import('./oop/what-is-object-oriented-programming'),
  'oop-classes-and-objects': () => import('./oop/classes-and-objects'),
  'oop-methods-and-behaviour': () => import('./oop/methods-and-behaviour'),
  'oop-encapsulation': () => import('./oop/encapsulation'),
  'oop-inheritance': () => import('./oop/inheritance'),
  'oop-polymorphism-and-duck-typing': () => import('./oop/polymorphism-and-duck-typing'),
  'oop-abstraction-with-abcs-and-protocols': () => import('./oop/abstraction-with-abcs-and-protocols'),
  'oop-composition-over-inheritance': () => import('./oop/composition-over-inheritance'),
  'oop-special-methods-and-dataclasses': () => import('./oop/special-methods-and-dataclasses'),
  'oop-when-oop-helps-and-when-it-doesnt': () => import('./oop/when-oop-helps-and-when-it-doesnt'),
  'aws-cdk-bootstrap-first-deploy': () => import('./aws-cdk/bootstrap-first-deploy'),
  'aws-cdk-props-outputs-cross-stack-references': () => import('./aws-cdk/props-outputs-cross-stack-references'),
  'aws-cdk-lambda-functions-api-gateway': () => import('./aws-cdk/lambda-functions-api-gateway'),
  'aws-cdk-dynamodb-permissions': () => import('./aws-cdk/dynamodb-permissions'),
  'aws-cdk-testing-your-infrastructure': () => import('./aws-cdk/testing-your-infrastructure'),
  'aws-cdk-writing-your-own-constructs': () => import('./aws-cdk/writing-your-own-constructs'),
  'aws-cdk-aspects-cdk-nag': () => import('./aws-cdk/aspects-cdk-nag'),
  'aws-cdk-environments-configuration': () => import('./aws-cdk/environments-configuration'),
  'bash-scripting-from-commands-to-scripts': () => import('./bash-scripting/from-commands-to-scripts'),
  'bash-scripting-variables-quoting': () => import('./bash-scripting/variables-quoting'),
  'bash-scripting-conditions-case': () => import('./bash-scripting/conditions-case'),
  'bash-scripting-loops': () => import('./bash-scripting/loops'),
  'bash-scripting-functions': () => import('./bash-scripting/functions'),
  'bash-scripting-arguments-options': () => import('./bash-scripting/arguments-options'),
  'bash-scripting-exit-codes-failing-safely': () => import('./bash-scripting/exit-codes-failing-safely'),
  'bash-scripting-arrays-heredocs-reading-files': () => import('./bash-scripting/arrays-heredocs-reading-files'),
  'bash-scripting-linting-testing-scripts': () => import('./bash-scripting/linting-testing-scripts'),
  'ai-agents-and-tool-use-the-model-context-protocol-mcp': () =>
    import('./ai-agents-and-tool-use/the-model-context-protocol-mcp'),
  'ai-agents-and-tool-use-the-agent-loop': () => import('./ai-agents-and-tool-use/the-agent-loop'),
  'langgraph-state-and-reducers': () => import('./langgraph/state-and-reducers'),
  'langgraph-checkpoints-and-threads': () => import('./langgraph/checkpoints-and-threads'),
  'langgraph-subgraphs-and-multi-agent-teams': () => import('./langgraph/subgraphs-and-multi-agent-teams'),
  'bash-scripting-automating-cafe-jobs': () => import('./bash-scripting/automating-cafe-jobs'),
  'how-llms-work-predicting-the-next-token': () => import('./how-llms-work/predicting-the-next-token'),
  'how-llms-work-context-windows': () => import('./how-llms-work/context-windows'),
  'how-llms-work-embeddings-and-meaning': () => import('./how-llms-work/embeddings-and-meaning'),
  'building-with-llms-tool-calling': () => import('./building-with-llms/tool-calling'),
  'retrieval-augmented-generation-embeddings-and-vector-search': () =>
    import('./retrieval-augmented-generation/embeddings-and-vector-search'),
  'retrieval-augmented-generation-building-the-retrieval-pipeline': () =>
    import('./retrieval-augmented-generation/building-the-retrieval-pipeline'),
};
