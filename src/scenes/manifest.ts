import type { SceneMeta } from '../lib/scene/types';
import dockerWhyContainers from './docker/why-containers.meta';
import dockerImagesAndLayers from './docker/images-and-layers.meta';
import dockerWritingADockerfile from './docker/writing-a-dockerfile.meta';
import dockerRunningContainers from './docker/running-containers.meta';
import dockerVolumesAndBindMounts from './docker/volumes-and-bind-mounts.meta';
import dockerContainerNetworking from './docker/container-networking.meta';
import dockerDockerCompose from './docker/docker-compose.meta';
import dockerRegistriesAndTags from './docker/registries-and-tags.meta';
import dockerMultiStageBuildsAndImageSize from './docker/multi-stage-builds-and-image-size.meta';
import dockerContainerSecurityBasics from './docker/container-security-basics.meta';
import gitWhatIsVersionControl from './git/what-is-version-control.meta';
import gitCommitsAndTheThreeAreas from './git/commits-and-the-three-areas.meta';
import gitBranches from './git/branches.meta';
import gitMerging from './git/merging.meta';
import gitRebasing from './git/rebasing.meta';
import gitResolvingConflicts from './git/resolving-conflicts.meta';
import gitRemotesPushPullAndFetch from './git/remotes-push-pull-and-fetch.meta';
import gitUndoingThings from './git/undoing-things.meta';
import gitHistoryAndInvestigation from './git/history-and-investigation.meta';
import gitPullRequestsAndCollaboration from './git/pull-requests-and-collaboration.meta';
import kubernetesFundamentalsContainersIn5Minutes from './kubernetes-fundamentals/containers-in-5-minutes.meta';
import kubernetesFundamentalsWhatIsKubernetes from './kubernetes-fundamentals/what-is-kubernetes.meta';
import kubernetesFundamentalsClusterAnatomy from './kubernetes-fundamentals/cluster-anatomy.meta';
import kubernetesFundamentalsPods from './kubernetes-fundamentals/pods.meta';
import kubernetesFundamentalsDeploymentsAndReplicasets from './kubernetes-fundamentals/deployments-and-replicasets.meta';
import kubernetesFundamentalsServicesAndNetworking from './kubernetes-fundamentals/services-and-networking.meta';
import kubernetesFundamentalsConfigmapsAndSecrets from './kubernetes-fundamentals/configmaps-and-secrets.meta';
import kubernetesFundamentalsStorage from './kubernetes-fundamentals/storage.meta';
import kubernetesFundamentalsIngress from './kubernetes-fundamentals/ingress.meta';
import kubernetesFundamentalsScalingAndSelfHealing from './kubernetes-fundamentals/scaling-and-self-healing.meta';
import kubernetesCloudManagedKubernetesExplained from './kubernetes-cloud/managed-kubernetes-explained.meta';
import kubernetesCloudComparingGkeEksAndAks from './kubernetes-cloud/comparing-gke-eks-and-aks.meta';
import kubernetesCloudContainerRegistries from './kubernetes-cloud/container-registries.meta';
import kubernetesCloudCloudIdentityAndAccess from './kubernetes-cloud/cloud-identity-and-access.meta';
import kubernetesCloudDeployingToGke from './kubernetes-cloud/deploying-to-gke.meta';
import kubernetesCloudDeployingToEks from './kubernetes-cloud/deploying-to-eks.meta';
import kubernetesCloudDeployingToAks from './kubernetes-cloud/deploying-to-aks.meta';
import kubernetesCloudCloudLoadBalancersAndIngress from './kubernetes-cloud/cloud-load-balancers-and-ingress.meta';
import kafkaEventStreamingExplained from './kafka/event-streaming-explained.meta';
import kafkaTopicsPartitionsAndOffsets from './kafka/topics-partitions-and-offsets.meta';
import kafkaBrokersAndClusters from './kafka/brokers-and-clusters.meta';
import kafkaReplicationAndFaultTolerance from './kafka/replication-and-fault-tolerance.meta';
import kafkaDeliveryGuarantees from './kafka/delivery-guarantees.meta';
import kafkaSchemasAndSerialisation from './kafka/schemas-and-serialisation.meta';
import kafkaProducers from './kafka/producers.meta';
import kafkaConsumersAndConsumerGroups from './kafka/consumers-and-consumer-groups.meta';
import kafkaKafkaConnect from './kafka/kafka-connect.meta';
import kafkaStreamProcessing from './kafka/stream-processing.meta';
import kafkaManagedKafkaInTheCloud from './kafka/managed-kafka-in-the-cloud.meta';
import solidWhyDesignPrinciplesMatter from './solid/why-design-principles-matter.meta';
import solidSingleResponsibility from './solid/single-responsibility.meta';
import solidOpenClosed from './solid/open-closed.meta';
import solidLiskovSubstitution from './solid/liskov-substitution.meta';
import solidInterfaceSegregation from './solid/interface-segregation.meta';
import solidDependencyInversion from './solid/dependency-inversion.meta';
import solidRefactoringWithSolid from './solid/refactoring-with-solid.meta';
import solidWhenNotToUseSolid from './solid/when-not-to-use-solid.meta';
import edaEventDrivenArchitectureExplained from './event-driven-architecture/event-driven-architecture-explained.meta';
import edaEventsCommandsAndMessages from './event-driven-architecture/events-commands-and-messages.meta';
import edaPublishSubscribeVsQueues from './event-driven-architecture/publish-subscribe-vs-queues.meta';
import edaEventNotificationVsEventCarriedStateTransfer from './event-driven-architecture/event-notification-vs-event-carried-state-transfer.meta';
import edaChoreographyVsOrchestration from './event-driven-architecture/choreography-vs-orchestration.meta';
import edaEventSourcing from './event-driven-architecture/event-sourcing.meta';
import edaCqrs from './event-driven-architecture/cqrs.meta';
import edaIdempotencyOrderingAndDelivery from './event-driven-architecture/idempotency-ordering-and-delivery.meta';
import edaEventSchemasAndVersioning from './event-driven-architecture/event-schemas-and-versioning.meta';
import edaObservingAndDebuggingEventDrivenSystems from './event-driven-architecture/observing-and-debugging-event-driven-systems.meta';
import edaEdaOnARealBroker from './event-driven-architecture/eda-on-a-real-broker.meta';
import tddWhyTestFirst from './tdd/why-test-first.meta';
import tddRedGreenRefactor from './tdd/red-green-refactor.meta';
import tddYourFirstFailingTest from './tdd/your-first-failing-test.meta';
import tddSmallStepsAndTriangulation from './tdd/small-steps-and-triangulation.meta';
import tddNamingTestsAndArrangeActAssert from './tdd/naming-tests-and-arrange-act-assert.meta';
import tddTestDoublesStubsMocksAndFakes from './tdd/test-doubles-stubs-mocks-and-fakes.meta';
import tddTestingAtTheEdgesTimeRandomnessAndFiles from './tdd/testing-at-the-edges-time-randomness-and-files.meta';
import tddTestDrivingABugFix from './tdd/test-driving-a-bug-fix.meta';
import tddOutsideInTdd from './tdd/outside-in-tdd.meta';
import tddWhenTddIsHardAndWhatToDo from './tdd/when-tdd-is-hard-and-what-to-do.meta';
import becomingAManagerFromDoerToManager from './becoming-a-manager/from-doer-to-manager.meta';
import becomingAManagerDelegatingWell from './becoming-a-manager/delegating-well.meta';
import becomingAManagerPrioritisingAndSayingNo from './becoming-a-manager/prioritising-and-saying-no.meta';
import dddWhatDddIsFor from './ddd/what-ddd-is-for.meta';
import dddUbiquitousLanguage from './ddd/ubiquitous-language.meta';
import dddBoundedContextsAndContextMaps from './ddd/bounded-contexts-and-context-maps.meta';
import dddEntitiesAndValueObjects from './ddd/entities-and-value-objects.meta';
import dddAggregatesAndInvariants from './ddd/aggregates-and-invariants.meta';
import dddRepositoriesAndDomainServices from './ddd/repositories-and-domain-services.meta';
import dddDomainEvents from './ddd/domain-events.meta';
import dddHexagonalArchitecturePortsAndAdapters from './ddd/hexagonal-architecture-ports-and-adapters.meta';
import dddAntiCorruptionLayers from './ddd/anti-corruption-layers.meta';
import dddWhenDddIsOverkill from './ddd/when-ddd-is-overkill.meta';
import designPatternsWhatPatternsAreAndArenT from './design-patterns/what-patterns-are-and-aren-t.meta';
import designPatternsStrategy from './design-patterns/strategy.meta';
import designPatternsObserver from './design-patterns/observer.meta';
import designPatternsDecorator from './design-patterns/decorator.meta';
import designPatternsAdapter from './design-patterns/adapter.meta';
import designPatternsFactory from './design-patterns/factory.meta';
import designPatternsCommand from './design-patterns/command.meta';
import designPatternsState from './design-patterns/state.meta';
import designPatternsPatternsThePythonicWay from './design-patterns/patterns-the-pythonic-way.meta';
import designPatternsChoosingAPatternAndAvoidingPatternOverload from './design-patterns/choosing-a-pattern-and-avoiding-pattern-overload.meta';
import mentoringAndGrowingPeopleMentorCoachOrSponsor from './mentoring-and-growing-people/mentor-coach-or-sponsor.meta';
import mentoringAndGrowingPeopleListeningAndAskingGreatQuestions from './mentoring-and-growing-people/listening-and-asking-great-questions.meta';
import mentoringAndGrowingPeopleBuildingAGrowthPlan from './mentoring-and-growing-people/building-a-growth-plan.meta';
import apiDesignWhatMakesAGoodApi from './api-design/what-makes-a-good-api.meta';
import apiDesignResourcesAndUrls from './api-design/resources-and-urls.meta';
import apiDesignHttpMethodsAndStatusCodes from './api-design/http-methods-and-status-codes.meta';
import apiDesignRequestAndResponseShapes from './api-design/request-and-response-shapes.meta';
import apiDesignErrorsThatHelp from './api-design/errors-that-help.meta';
import apiDesignPaginationFilteringAndSorting from './api-design/pagination-filtering-and-sorting.meta';
import apiDesignIdempotencyAndSafeRetries from './api-design/idempotency-and-safe-retries.meta';
import apiDesignVersioningAndBreakingChanges from './api-design/versioning-and-breaking-changes.meta';
import apiDesignContractsWithOpenapi from './api-design/contracts-with-openapi.meta';
import apiDesignChoosingAnApiStyle from './api-design/choosing-an-api-style.meta';
import terraformWhatIsInfrastructureAsCode from './terraform/what-is-infrastructure-as-code.meta';
import terraformProvidersResourcesState from './terraform/providers-resources-state.meta';
import terraformPlanApply from './terraform/plan-apply.meta';
import commandLineWhatIsTheShell from './command-line/what-is-the-shell.meta';
import commandLineFindingYourWay from './command-line/finding-your-way.meta';
import commandLineFilesFolders from './command-line/files-folders.meta';
import commandLineEnvironmentVariablesPath from './command-line/environment-variables-path.meta';
import commandLineYourFirstShellScript from './command-line/your-first-shell-script.meta';
import commandLineReadingFiles from './command-line/reading-files.meta';
import commandLinePipesRedirection from './command-line/pipes-redirection.meta';
import commandLineSearching from './command-line/searching.meta';
import commandLineTextTools from './command-line/text-tools.meta';
import commandLinePermissionsOwnership from './command-line/permissions-ownership.meta';
import commandLineProcessesJobs from './command-line/processes-jobs.meta';
import bashScriptingFromCommandsToScripts from './bash-scripting/from-commands-to-scripts.meta';
import bashScriptingVariablesQuoting from './bash-scripting/variables-quoting.meta';
import bashScriptingConditionsCase from './bash-scripting/conditions-case.meta';
import bashScriptingLoops from './bash-scripting/loops.meta';
import bashScriptingFunctions from './bash-scripting/functions.meta';
import bashScriptingArgumentsOptions from './bash-scripting/arguments-options.meta';
import bashScriptingExitCodesFailingSafely from './bash-scripting/exit-codes-failing-safely.meta';
import bashScriptingArraysHeredocsReadingFiles from './bash-scripting/arrays-heredocs-reading-files.meta';
import bashScriptingLintingTestingScripts from './bash-scripting/linting-testing-scripts.meta';
import aiAgentsAndToolUseTheModelContextProtocolMcp from './ai-agents-and-tool-use/the-model-context-protocol-mcp.meta';
import aiAgentsAndToolUseTheAgentLoop from './ai-agents-and-tool-use/the-agent-loop.meta';
import langgraphStateAndReducers from './langgraph/state-and-reducers.meta';
import langgraphCheckpointsAndThreads from './langgraph/checkpoints-and-threads.meta';
import langgraphSubgraphsAndMultiAgentTeams from './langgraph/subgraphs-and-multi-agent-teams.meta';
import bashScriptingAutomatingCafeJobs from './bash-scripting/automating-cafe-jobs.meta';
import buildingWithLlmsToolCalling from './building-with-llms/tool-calling.meta';
import ragEmbeddingsAndVectorSearch from './retrieval-augmented-generation/embeddings-and-vector-search.meta';
import ragBuildingTheRetrievalPipeline from './retrieval-augmented-generation/building-the-retrieval-pipeline.meta';
import networkingForDevelopersFirewallsNat from './networking-for-developers/firewalls-nat.meta';
import networkingForDevelopersDebuggingConnections from './networking-for-developers/debugging-connections.meta';
import networkingForDevelopersDns from './networking-for-developers/dns.meta';
import networkingForDevelopersHttpOverTheWire from './networking-for-developers/http-over-the-wire.meta';
import networkingForDevelopersTlsHttps from './networking-for-developers/tls-https.meta';
import difficultConversationsWhyConversationsGetDifficult from './difficult-conversations/why-conversations-get-difficult.meta';
import difficultConversationsPreparingForAHardConversation from './difficult-conversations/preparing-for-a-hard-conversation.meta';
import difficultConversationsDeliveringBadNews from './difficult-conversations/delivering-bad-news.meta';
import managingPerformanceWhatGoodPerformanceLooksLike from './managing-performance/what-good-performance-looks-like.meta';
import managingPerformanceCantOrWontFindingTheCause from './managing-performance/cant-or-wont-finding-the-cause.meta';
import managingPerformanceRatingsAndCalibration from './managing-performance/ratings-and-calibration.meta';
import hiringAndOnboardingStructuredInterviewQuestions from './hiring-and-onboarding/structured-interview-questions.meta';
import hiringAndOnboardingMakingTheDecision from './hiring-and-onboarding/making-the-decision.meta';
import hiringAndOnboardingTheFirstTwoWeeks from './hiring-and-onboarding/the-first-two-weeks.meta';
import runningGreatMeetingsFacilitatingTheRoom from './running-great-meetings/facilitating-the-room.meta';
import runningGreatMeetingsMakingDecisionsInMeetings from './running-great-meetings/making-decisions-in-meetings.meta';
import runningGreatMeetingsRunningARetrospective from './running-great-meetings/running-a-retrospective.meta';
import makingGoodDecisionsWhyDecisionsGetStuck from './making-good-decisions/why-decisions-get-stuck.meta';
import makingGoodDecisionsOneWayAndTwoWayDoors from './making-good-decisions/one-way-and-two-way-doors.meta';
import makingGoodDecisionsWhoDecides from './making-good-decisions/who-decides.meta';
import communicatingClearlyWhyMessagesGoWrong from './communicating-clearly/why-messages-go-wrong.meta';
import communicatingClearlyPointFirst from './communicating-clearly/point-first.meta';
import communicatingClearlyWritingPlainly from './communicating-clearly/writing-plainly.meta';
import settingDirectionDirectionBeforePlans from './setting-direction/direction-before-plans.meta';
import settingDirectionAVisionPeopleCanPicture from './setting-direction/a-vision-people-can-picture.meta';
import settingDirectionDiagnosingTheChallenge from './setting-direction/diagnosing-the-challenge.meta';
import leadingLeadersFromTeamLeadToLeaderOfLeads from './leading-leaders/from-team-lead-to-leader-of-leads.meta';
import leadingLeadersHelpingANewLeadStartWell from './leading-leaders/helping-a-new-lead-start-well.meta';
import leadingLeadersHandingOverAWholeArea from './leading-leaders/handing-over-a-whole-area.meta';
import buildingHighPerformingTeamsWhatMakesATeamWork from './building-high-performing-teams/what-makes-a-team-work.meta';
import buildingHighPerformingTeamsPsychologicalSafety from './building-high-performing-teams/psychological-safety.meta';
import buildingHighPerformingTeamsHowTeamsGrow from './building-high-performing-teams/how-teams-grow.meta';
import leadingThroughChangeWhyChangeIsHard from './leading-through-change/why-change-is-hard.meta';
import leadingThroughChangeTheChangeCurve from './leading-through-change/the-change-curve.meta';
import leadingThroughChangeMakingChangeStick from './leading-through-change/making-change-stick.meta';
import influencingAndStakeholderManagementMappingYourStakeholders from './influencing-and-stakeholder-management/mapping-your-stakeholders.meta';
import influencingAndStakeholderManagementNegotiating from './influencing-and-stakeholder-management/negotiating.meta';
import influencingAndStakeholderManagementPresentingToSeniorPeople from './influencing-and-stakeholder-management/presenting-to-senior-people.meta';
import wellbeingAndResilienceWhyWellbeingIsPartOfTheJob from './wellbeing-and-resilience/why-wellbeing-is-part-of-the-job.meta';
import wellbeingAndResilienceBurnout from './wellbeing-and-resilience/burnout.meta';
import wellbeingAndResilienceBuildingTeamResilience from './wellbeing-and-resilience/building-team-resilience.meta';
import planningAndDeliveringWorkAgreeingWhyAndWhatDoneMeans from './planning-and-delivering-work/agreeing-why-and-what-done-means.meta';
import planningAndDeliveringWorkEstimatingHonestly from './planning-and-delivering-work/estimating-honestly.meta';
import planningAndDeliveringWorkAPlanPeopleCanSee from './planning-and-delivering-work/a-plan-people-can-see.meta';
import moneyAndMetricsForManagersHowTheCafeMakesMoney from './money-and-metrics-for-managers/how-the-cafe-makes-money.meta';
import moneyAndMetricsForManagersReadingAProfitAndLoss from './money-and-metrics-for-managers/reading-a-profit-and-loss.meta';
import moneyAndMetricsForManagersCostsMarginsAndBreakEven from './money-and-metrics-for-managers/costs-margins-and-break-even.meta';
import secureCodingThinkingLikeAnAttacker from './secure-coding/thinking-like-an-attacker.meta';
import secureCodingNeverTrustInput from './secure-coding/never-trust-input.meta';
import secureCodingInjection from './secure-coding/injection.meta';
import secureCodingPasswordsAndAuthentication from './secure-coding/passwords-and-authentication.meta';
import secureCodingAccessControl from './secure-coding/access-control.meta';
import secureCodingSecretsAndConfiguration from './secure-coding/secrets-and-configuration.meta';
import secureCodingCrossSiteScriptingAndOutputEncoding from './secure-coding/cross-site-scripting-and-output-encoding.meta';
import secureCodingRateLimitsAndAbuse from './secure-coding/rate-limits-and-abuse.meta';
import secureCodingDependenciesAndSupplyChain from './secure-coding/dependencies-and-supply-chain.meta';
import secureCodingSecureByDefault from './secure-coding/secure-by-default.meta';
import dataStructuresAndAlgorithmsSearchingAndSorting from './data-structures-and-algorithms/searching-and-sorting.meta';
import dataStructuresAndAlgorithmsWhyDataStructuresMatter from './data-structures-and-algorithms/why-data-structures-matter.meta';
import dataStructuresAndAlgorithmsBigOInPlainEnglish from './data-structures-and-algorithms/big-o-in-plain-english.meta';
import dataStructuresAndAlgorithmsStacksAndQueues from './data-structures-and-algorithms/stacks-and-queues.meta';
import dataStructuresAndAlgorithmsRecursion from './data-structures-and-algorithms/recursion.meta';
import networkingForDevelopersProxiesReverseProxies from './networking-for-developers/proxies-reverse-proxies.meta';
import networkingForDevelopersLoadBalancers from './networking-for-developers/load-balancers.meta';
import networkingForDevelopersHowNetworksFitTogether from './networking-for-developers/how-networks-fit-together.meta';
import networkingForDevelopersIpAddressesSubnets from './networking-for-developers/ip-addresses-subnets.meta';
import networkingForDevelopersTcpUdpPorts from './networking-for-developers/tcp-udp-ports.meta';
import httpAndCurlHowTheWebTalks from './http-and-curl/how-the-web-talks.meta';
import httpAndCurlAnatomyOfAnHttpRequest from './http-and-curl/anatomy-of-an-http-request.meta';
import httpAndCurlMethodsStatusCodes from './http-and-curl/methods-status-codes.meta';
import httpAndCurlHeadersContentTypes from './http-and-curl/headers-content-types.meta';
import softwareArchitectureStylesWhatIsSoftwareArchitecture from './software-architecture-styles/what-is-software-architecture.meta';
import softwareArchitectureStylesQualityAttributesAndTradeOffs from './software-architecture-styles/quality-attributes-and-trade-offs.meta';
import softwareArchitectureStylesLayeredArchitecture from './software-architecture-styles/layered-architecture.meta';
import softwareArchitectureStylesTheMonolith from './software-architecture-styles/the-monolith.meta';
import softwareArchitectureStylesTheModularMonolith from './software-architecture-styles/the-modular-monolith.meta';
import softwareArchitectureStylesMicroservices from './software-architecture-styles/microservices.meta';
import softwareArchitectureStylesHowServicesTalk from './software-architecture-styles/how-services-talk.meta';
import softwareArchitectureStylesDataOwnershipAndSplittingADatabase from './software-architecture-styles/data-ownership-and-splitting-a-database.meta';
import softwareArchitectureStylesEvolvingAnArchitecture from './software-architecture-styles/evolving-an-architecture.meta';
import softwareArchitectureStylesRecordingDecisionsAdrsAndC4Diagrams from './software-architecture-styles/recording-decisions-adrs-and-c4-diagrams.meta';
import terraformTerraformInCiCd from './terraform/terraform-in-ci-cd.meta';
import terraformDriftImportRefactoring from './terraform/drift-import-refactoring.meta';
import terraformVariablesOutputsLocals from './terraform/variables-outputs-locals.meta';
import terraformDataSourcesDependencies from './terraform/data-sources-dependencies.meta';
import terraformModules from './terraform/modules.meta';
import terraformRemoteStateLocking from './terraform/remote-state-locking.meta';
import terraformTerraformInTheCloud from './terraform/terraform-in-the-cloud.meta';
import terraformWorkspacesEnvironments from './terraform/workspaces-environments.meta';
import awsCdkWhatIsTheAwsCdk from './aws-cdk/what-is-the-aws-cdk.meta';
import awsCdkAppsStacksConstructs from './aws-cdk/apps-stacks-constructs.meta';
import awsCdkCdkInCiCd from './aws-cdk/cdk-in-ci-cd.meta';
import awsCdkRefactoringImporting from './aws-cdk/refactoring-importing.meta';
import awsCdkTheCafeInTheCloud from './aws-cdk/the-cafe-in-the-cloud.meta';
import dataStructuresAndAlgorithmsListsAndArrays from './data-structures-and-algorithms/lists-and-arrays.meta';
import dataStructuresAndAlgorithmsDictionariesSetsAndHashing from './data-structures-and-algorithms/dictionaries-sets-and-hashing.meta';
import observabilityAlertsThatMatter from './observability/alerts-that-matter.meta';
import observabilityDebuggingProductionWithTelemetry from './observability/debugging-production-with-telemetry.meta';
import observabilityFollowingARequestAcrossServices from './observability/following-a-request-across-services.meta';
import observabilityOpentelemetry from './observability/opentelemetry.meta';
import observabilityWhatToMeasure from './observability/what-to-measure.meta';
import observabilityTracesAndSpans from './observability/traces-and-spans.meta';
import observabilityWhyObservability from './observability/why-observability.meta';
import observabilityLogsThatHelp from './observability/logs-that-help.meta';
import observabilityLogContextAndCorrelationIds from './observability/log-context-and-correlation-ids.meta';
import observabilityMetrics from './observability/metrics.meta';
import dataStructuresAndAlgorithmsChoosingTheRightStructure from './data-structures-and-algorithms/choosing-the-right-structure.meta';
import httpAndCurlCors from './http-and-curl/cors.meta';
import httpAndCurlAuthenticationOnTheWire from './http-and-curl/authentication-on-the-wire.meta';
import httpAndCurlCookiesSessions from './http-and-curl/cookies-sessions.meta';
import httpAndCurlCachingConditionalRequests from './http-and-curl/caching-conditional-requests.meta';
import dataStructuresAndAlgorithmsTrees from './data-structures-and-algorithms/trees.meta';
import dataStructuresAndAlgorithmsGraphs from './data-structures-and-algorithms/graphs.meta';
import httpAndCurlCurlInDepth from './http-and-curl/curl-in-depth.meta';
import httpAndCurlCallingApisFromTheShell from './http-and-curl/calling-apis-from-the-shell.meta';
import nginxAndHttpsWhatNginxDoes from './nginx-and-https/what-nginx-does.meta';
import nginxAndHttpsServingStaticFiles from './nginx-and-https/serving-static-files.meta';
import nginxAndHttpsReverseProxyingTheSampleApp from './nginx-and-https/reverse-proxying-the-sample-app.meta';
import nginxAndHttpsLocationBlocksRouting from './nginx-and-https/location-blocks-routing.meta';
import nginxAndHttpsHttpsWithYourOwnCertificate from './nginx-and-https/https-with-your-own-certificate.meta';
import nginxAndHttpsRealCertificatesLetsEncryptAcme from './nginx-and-https/real-certificates-lets-encrypt-acme.meta';
import nginxAndHttpsLoadBalancingHealthChecks from './nginx-and-https/load-balancing-health-checks.meta';
import nginxAndHttpsCachingCompression from './nginx-and-https/caching-compression.meta';
import nginxAndHttpsRateLimitsSecurityHeaders from './nginx-and-https/rate-limits-security-headers.meta';
import nginxAndHttpsLogsTroubleshooting from './nginx-and-https/logs-troubleshooting.meta';
import sqlAndPostgresqlWhyDatabases from './sql-and-postgresql/why-databases.meta';
import sqlAndPostgresqlTablesRowsTypes from './sql-and-postgresql/tables-rows-types.meta';
import databasesAndDataModellingWhyDatabases from './databases-and-data-modelling/why-databases.meta';
import databasesAndDataModellingTablesRowsAndKeys from './databases-and-data-modelling/tables-rows-and-keys.meta';
import cleanCodeWhyReadabilityMatters from './clean-code/why-readability-matters.meta';
import cleanCodeNamesThatExplain from './clean-code/names-that-explain.meta';
import debuggingAndTroubleshootingADebuggingMindset from './debugging-and-troubleshooting/a-debugging-mindset.meta';
import debuggingAndTroubleshootingReadingErrorMessagesAndStackTraces from './debugging-and-troubleshooting/reading-error-messages-and-stack-traces.meta';
import sqlAndPostgresqlChangingData from './sql-and-postgresql/changing-data.meta';
import sqlAndPostgresqlUsersRolesPermissions from './sql-and-postgresql/users-roles-permissions.meta';
import sqlAndPostgresqlJoins from './sql-and-postgresql/joins.meta';
import sqlAndPostgresqlGroupingAggregates from './sql-and-postgresql/grouping-aggregates.meta';
import sqlAndPostgresqlQueryingWithSelect from './sql-and-postgresql/querying-with-select.meta';
import sqlAndPostgresqlFilteringSortingLimiting from './sql-and-postgresql/filtering-sorting-limiting.meta';
import sqlAndPostgresqlBackupRestore from './sql-and-postgresql/backup-restore.meta';
import sqlAndPostgresqlExplainIndexesInPostgresql from './sql-and-postgresql/explain-indexes-in-postgresql.meta';
import databasesAndDataModellingTransactionsAndAcid from './databases-and-data-modelling/transactions-and-acid.meta';
import databasesAndDataModellingIsolationAndLostUpdates from './databases-and-data-modelling/isolation-and-lost-updates.meta';
import cleanCodeSmallFocusedFunctions from './clean-code/small-focused-functions.meta';
import cleanCodeCommentsDocstringsAndSelfExplainingCode from './clean-code/comments-docstrings-and-self-explaining-code.meta';
import cleanCodeFormattingAndLinters from './clean-code/formatting-and-linters.meta';
import cleanCodeTypeHintsForReaders from './clean-code/type-hints-for-readers.meta';
import cleanCodeHandlingErrorsCleanly from './clean-code/handling-errors-cleanly.meta';
import cleanCodeSpottingCodeSmells from './clean-code/spotting-code-smells.meta';
import debuggingAndTroubleshootingReproducingTheBug from './debugging-and-troubleshooting/reproducing-the-bug.meta';
import debuggingAndTroubleshootingPrintDebuggingAndLogging from './debugging-and-troubleshooting/print-debugging-and-logging.meta';
import sqlAndPostgresqlJsonbFullTextSearch from './sql-and-postgresql/jsonb-full-text-search.meta';
import databasesAndDataModellingModellingTheCafe from './databases-and-data-modelling/modelling-the-cafe.meta';
import databasesAndDataModellingQueryingWithSql from './databases-and-data-modelling/querying-with-sql.meta';
import databasesAndDataModellingNormalisation from './databases-and-data-modelling/normalisation.meta';
import databasesAndDataModellingIndexes from './databases-and-data-modelling/indexes.meta';
import debuggingAndTroubleshootingFindingTheCommitWithGitBisect from './debugging-and-troubleshooting/finding-the-commit-with-git-bisect.meta';
import debuggingAndTroubleshootingBugsThatHide from './debugging-and-troubleshooting/bugs-that-hide.meta';
import debuggingAndTroubleshootingDebuggingCodeYouDidntWrite from './debugging-and-troubleshooting/debugging-code-you-didnt-write.meta';
import debuggingAndTroubleshootingAfterTheFix from './debugging-and-troubleshooting/after-the-fix.meta';
import debuggingAndTroubleshootingSteppingThroughWithPdb from './debugging-and-troubleshooting/stepping-through-with-pdb.meta';
import debuggingAndTroubleshootingNarrowingItDown from './debugging-and-troubleshooting/narrowing-it-down.meta';
import databasesAndDataModellingMigrations from './databases-and-data-modelling/migrations.meta';
import databasesAndDataModellingSqlOrNosql from './databases-and-data-modelling/sql-or-nosql.meta';
import cleanCodeKeepItSimple from './clean-code/keep-it-simple.meta';
import cleanCodeCodeThatsEasyToReview from './clean-code/code-thats-easy-to-review.meta';
import redisAndCachingWhyCache from './redis-and-caching/why-cache.meta';
import redisAndCachingRedisBasics from './redis-and-caching/redis-basics.meta';
import functionalProgrammingConceptsWhatIsFunctionalProgramming from './functional-programming-concepts/what-is-functional-programming.meta';
import functionalProgrammingConceptsPureFunctions from './functional-programming-concepts/pure-functions.meta';
import concurrencyAndAsyncWhyConcurrency from './concurrency-and-async/why-concurrency.meta';
import concurrencyAndAsyncThreads from './concurrency-and-async/threads.meta';
import monitoringWithPrometheusAndGrafanaFromPrinciplesToAStack from './monitoring-with-prometheus-and-grafana/from-principles-to-a-stack.meta';
import monitoringWithPrometheusAndGrafanaCollectingLogsWithLoki from './monitoring-with-prometheus-and-grafana/collecting-logs-with-loki.meta';
import ciCdWithGitHubActionsWhatIsCiCd from './ci-cd-with-github-actions/what-is-ci-cd.meta';
import ciCdWithGitHubActionsWorkflowsJobsSteps from './ci-cd-with-github-actions/workflows-jobs-steps.meta';
import helmAndGitopsWhyPackageKubernetesApps from './helm-and-gitops/why-package-kubernetes-apps.meta';
import helmAndGitopsChartsReleasesRepositories from './helm-and-gitops/charts-releases-repositories.meta';
import functionalProgrammingConceptsImmutability from './functional-programming-concepts/immutability.meta';
import functionalProgrammingConceptsFunctionsAsValues from './functional-programming-concepts/functions-as-values.meta';
import functionalProgrammingConceptsHigherOrderFunctions from './functional-programming-concepts/higher-order-functions.meta';
import functionalProgrammingConceptsComprehensionsAndGenerators from './functional-programming-concepts/comprehensions-and-generators.meta';
import functionalProgrammingConceptsClosuresAndPartialApplication from './functional-programming-concepts/closures-and-partial-application.meta';
import functionalProgrammingConceptsCompositionAndPipelines from './functional-programming-concepts/composition-and-pipelines.meta';
import redisAndCachingCacheInvalidation from './redis-and-caching/cache-invalidation.meta';
import redisAndCachingPubSubStreams from './redis-and-caching/pub-sub-streams.meta';
import redisAndCachingRateLimitingCounters from './redis-and-caching/rate-limiting-counters.meta';
import functionalProgrammingConceptsLazyEvaluationWithItertools from './functional-programming-concepts/lazy-evaluation-with-itertools.meta';
import functionalProgrammingConceptsFunctionalCoreImperativeShell from './functional-programming-concepts/functional-core-imperative-shell.meta';
import redisAndCachingDataTypes from './redis-and-caching/data-types.meta';
import redisAndCachingExpiryEviction from './redis-and-caching/expiry-eviction.meta';
import redisAndCachingCachingPatterns from './redis-and-caching/caching-patterns.meta';
import concurrencyAndAsyncRaceConditions from './concurrency-and-async/race-conditions.meta';
import concurrencyAndAsyncLocksAndDeadlocks from './concurrency-and-async/locks-and-deadlocks.meta';
import concurrencyAndAsyncProducersConsumersAndQueues from './concurrency-and-async/producers-consumers-and-queues.meta';
import redisAndCachingPersistenceDurability from './redis-and-caching/persistence-durability.meta';
import redisAndCachingRedisInProduction from './redis-and-caching/redis-in-production.meta';
import concurrencyAndAsyncProcessesAndTheGil from './concurrency-and-async/processes-and-the-gil.meta';
import concurrencyAndAsyncExecutorsWithConcurrentFutures from './concurrency-and-async/executors-with-concurrent-futures.meta';
import concurrencyAndAsyncAsyncAndAwait from './concurrency-and-async/async-and-await.meta';
import monitoringWithPrometheusAndGrafanaMetricsPrometheus from './monitoring-with-prometheus-and-grafana/metrics-prometheus.meta';
import monitoringWithPrometheusAndGrafanaPromqlBasics from './monitoring-with-prometheus-and-grafana/promql-basics.meta';
import monitoringWithPrometheusAndGrafanaDashboardsWithGrafana from './monitoring-with-prometheus-and-grafana/dashboards-with-grafana.meta';
import concurrencyAndAsyncAsyncInPractice from './concurrency-and-async/async-in-practice.meta';
import concurrencyAndAsyncChoosingAConcurrencyModel from './concurrency-and-async/choosing-a-concurrency-model.meta';
import monitoringWithPrometheusAndGrafanaAlertingWithAlertmanager from './monitoring-with-prometheus-and-grafana/alerting-with-alertmanager.meta';
import monitoringWithPrometheusAndGrafanaTracesWithTempo from './monitoring-with-prometheus-and-grafana/traces-with-tempo.meta';
import monitoringWithPrometheusAndGrafanaTheOpentelemetryCollector from './monitoring-with-prometheus-and-grafana/the-opentelemetry-collector.meta';
import ciCdWithGitHubActionsTriggersEvents from './ci-cd-with-github-actions/triggers-events.meta';
import ciCdWithGitHubActionsRunningTestsOnEveryPush from './ci-cd-with-github-actions/running-tests-on-every-push.meta';
import ciCdWithGitHubActionsMatrixBuildsCaching from './ci-cd-with-github-actions/matrix-builds-caching.meta';
import monitoringWithPrometheusAndGrafanaTheStackOnKubernetes from './monitoring-with-prometheus-and-grafana/the-stack-on-kubernetes.meta';
import monitoringWithPrometheusAndGrafanaSlosBurnRateAlertsInPractice from './monitoring-with-prometheus-and-grafana/slos-burn-rate-alerts-in-practice.meta';
import helmAndGitopsInstallingUpgradingReleases from './helm-and-gitops/installing-upgrading-releases.meta';
import helmAndGitopsWritingYourFirstChart from './helm-and-gitops/writing-your-first-chart.meta';
import helmAndGitopsTemplatesValues from './helm-and-gitops/templates-values.meta';
import ciCdWithGitHubActionsSecretsVariables from './ci-cd-with-github-actions/secrets-variables.meta';
import ciCdWithGitHubActionsBuildingPushingADockerImage from './ci-cd-with-github-actions/building-pushing-a-docker-image.meta';
import ciCdWithGitHubActionsArtifactsReusableWorkflows from './ci-cd-with-github-actions/artifacts-reusable-workflows.meta';
import ciCdWithGitHubActionsEnvironmentsApprovalsDeployments from './ci-cd-with-github-actions/environments-approvals-deployments.meta';
import ciCdWithGitHubActionsSecuringYourPipelines from './ci-cd-with-github-actions/securing-your-pipelines.meta';
import helmAndGitopsDependenciesHooks from './helm-and-gitops/dependencies-hooks.meta';
import helmAndGitopsWhatIsGitops from './helm-and-gitops/what-is-gitops.meta';
import helmAndGitopsArgoCdBasics from './helm-and-gitops/argo-cd-basics.meta';
import helmAndGitopsPromotingBetweenEnvironments from './helm-and-gitops/promoting-between-environments.meta';
import helmAndGitopsRollbacksDrift from './helm-and-gitops/rollbacks-drift.meta';
import oopWhatIsObjectOrientedProgramming from './oop/what-is-object-oriented-programming.meta';
import oopClassesAndObjects from './oop/classes-and-objects.meta';
import oopMethodsAndBehaviour from './oop/methods-and-behaviour.meta';
import oopEncapsulation from './oop/encapsulation.meta';
import oopInheritance from './oop/inheritance.meta';
import oopPolymorphismAndDuckTyping from './oop/polymorphism-and-duck-typing.meta';
import oopAbstractionWithAbcsAndProtocols from './oop/abstraction-with-abcs-and-protocols.meta';
import oopCompositionOverInheritance from './oop/composition-over-inheritance.meta';
import oopSpecialMethodsAndDataclasses from './oop/special-methods-and-dataclasses.meta';
import oopWhenOopHelpsAndWhenItDoesnt from './oop/when-oop-helps-and-when-it-doesnt.meta';
import awsCdkBootstrapFirstDeploy from './aws-cdk/bootstrap-first-deploy.meta';
import awsCdkPropsOutputsCrossStackReferences from './aws-cdk/props-outputs-cross-stack-references.meta';
import awsCdkLambdaFunctionsApiGateway from './aws-cdk/lambda-functions-api-gateway.meta';
import awsCdkDynamodbPermissions from './aws-cdk/dynamodb-permissions.meta';
import awsCdkTestingYourInfrastructure from './aws-cdk/testing-your-infrastructure.meta';
import awsCdkWritingYourOwnConstructs from './aws-cdk/writing-your-own-constructs.meta';
import awsCdkAspectsCdkNag from './aws-cdk/aspects-cdk-nag.meta';
import awsCdkEnvironmentsConfiguration from './aws-cdk/environments-configuration.meta';
import howLlmsWorkPredictingTheNextToken from './how-llms-work/predicting-the-next-token.meta';
import howLlmsWorkContextWindows from './how-llms-work/context-windows.meta';
import howLlmsWorkEmbeddingsAndMeaning from './how-llms-work/embeddings-and-meaning.meta';

/**
 * Every Scene's data (no Three.js), keyed by Scene id. The build-time
 * validator checks each one has a fallback image and a description for every
 * Step (PRD §13.1); Cheatsheets reuse the fallback images as diagrams.
 *
 * To add a Scene: create `<course>/<name>.meta.ts` and `<course>/<name>.tsx`,
 * add the meta here and a loader in `registry.ts`.
 */
export const sceneManifest = {
  'docker-why-containers': dockerWhyContainers,
  'docker-images-and-layers': dockerImagesAndLayers,
  'docker-writing-a-dockerfile': dockerWritingADockerfile,
  'docker-running-containers': dockerRunningContainers,
  'docker-volumes-and-bind-mounts': dockerVolumesAndBindMounts,
  'docker-container-networking': dockerContainerNetworking,
  'docker-docker-compose': dockerDockerCompose,
  'docker-registries-and-tags': dockerRegistriesAndTags,
  'docker-multi-stage-builds-and-image-size': dockerMultiStageBuildsAndImageSize,
  'docker-container-security-basics': dockerContainerSecurityBasics,
  'git-what-is-version-control': gitWhatIsVersionControl,
  'git-commits-and-the-three-areas': gitCommitsAndTheThreeAreas,
  'git-branches': gitBranches,
  'git-merging': gitMerging,
  'git-rebasing': gitRebasing,
  'git-resolving-conflicts': gitResolvingConflicts,
  'git-remotes-push-pull-and-fetch': gitRemotesPushPullAndFetch,
  'git-undoing-things': gitUndoingThings,
  'git-history-and-investigation': gitHistoryAndInvestigation,
  'git-pull-requests-and-collaboration': gitPullRequestsAndCollaboration,
  'kubernetes-fundamentals-containers-in-5-minutes': kubernetesFundamentalsContainersIn5Minutes,
  'kubernetes-fundamentals-what-is-kubernetes': kubernetesFundamentalsWhatIsKubernetes,
  'kubernetes-fundamentals-cluster-anatomy': kubernetesFundamentalsClusterAnatomy,
  'kubernetes-fundamentals-pods': kubernetesFundamentalsPods,
  'kubernetes-fundamentals-deployments-and-replicasets': kubernetesFundamentalsDeploymentsAndReplicasets,
  'kubernetes-fundamentals-services-and-networking': kubernetesFundamentalsServicesAndNetworking,
  'kubernetes-fundamentals-configmaps-and-secrets': kubernetesFundamentalsConfigmapsAndSecrets,
  'kubernetes-fundamentals-storage': kubernetesFundamentalsStorage,
  'kubernetes-fundamentals-ingress': kubernetesFundamentalsIngress,
  'kubernetes-fundamentals-scaling-and-self-healing': kubernetesFundamentalsScalingAndSelfHealing,
  'kubernetes-cloud-managed-kubernetes-explained': kubernetesCloudManagedKubernetesExplained,
  'kubernetes-cloud-comparing-gke-eks-and-aks': kubernetesCloudComparingGkeEksAndAks,
  'kubernetes-cloud-container-registries': kubernetesCloudContainerRegistries,
  'kubernetes-cloud-cloud-identity-and-access': kubernetesCloudCloudIdentityAndAccess,
  'kubernetes-cloud-deploying-to-gke': kubernetesCloudDeployingToGke,
  'kubernetes-cloud-deploying-to-eks': kubernetesCloudDeployingToEks,
  'kubernetes-cloud-deploying-to-aks': kubernetesCloudDeployingToAks,
  'kubernetes-cloud-cloud-load-balancers-and-ingress': kubernetesCloudCloudLoadBalancersAndIngress,
  'kafka-event-streaming-explained': kafkaEventStreamingExplained,
  'kafka-topics-partitions-and-offsets': kafkaTopicsPartitionsAndOffsets,
  'kafka-brokers-and-clusters': kafkaBrokersAndClusters,
  'kafka-replication-and-fault-tolerance': kafkaReplicationAndFaultTolerance,
  'kafka-delivery-guarantees': kafkaDeliveryGuarantees,
  'kafka-schemas-and-serialisation': kafkaSchemasAndSerialisation,
  'kafka-producers': kafkaProducers,
  'kafka-consumers-and-consumer-groups': kafkaConsumersAndConsumerGroups,
  'kafka-kafka-connect': kafkaKafkaConnect,
  'kafka-stream-processing': kafkaStreamProcessing,
  'kafka-managed-kafka-in-the-cloud': kafkaManagedKafkaInTheCloud,
  'solid-why-design-principles-matter': solidWhyDesignPrinciplesMatter,
  'solid-single-responsibility': solidSingleResponsibility,
  'solid-open-closed': solidOpenClosed,
  'solid-liskov-substitution': solidLiskovSubstitution,
  'solid-interface-segregation': solidInterfaceSegregation,
  'solid-dependency-inversion': solidDependencyInversion,
  'solid-refactoring-with-solid': solidRefactoringWithSolid,
  'solid-when-not-to-use-solid': solidWhenNotToUseSolid,
  'event-driven-architecture-event-driven-architecture-explained': edaEventDrivenArchitectureExplained,
  'event-driven-architecture-events-commands-and-messages': edaEventsCommandsAndMessages,
  'event-driven-architecture-publish-subscribe-vs-queues': edaPublishSubscribeVsQueues,
  'event-driven-architecture-event-notification-vs-event-carried-state-transfer':
    edaEventNotificationVsEventCarriedStateTransfer,
  'event-driven-architecture-choreography-vs-orchestration': edaChoreographyVsOrchestration,
  'event-driven-architecture-event-sourcing': edaEventSourcing,
  'event-driven-architecture-cqrs': edaCqrs,
  'event-driven-architecture-idempotency-ordering-and-delivery': edaIdempotencyOrderingAndDelivery,
  'event-driven-architecture-event-schemas-and-versioning': edaEventSchemasAndVersioning,
  'event-driven-architecture-observing-and-debugging-event-driven-systems': edaObservingAndDebuggingEventDrivenSystems,
  'event-driven-architecture-eda-on-a-real-broker': edaEdaOnARealBroker,
  'tdd-why-test-first': tddWhyTestFirst,
  'tdd-red-green-refactor': tddRedGreenRefactor,
  'tdd-your-first-failing-test': tddYourFirstFailingTest,
  'tdd-small-steps-and-triangulation': tddSmallStepsAndTriangulation,
  'tdd-naming-tests-and-arrange-act-assert': tddNamingTestsAndArrangeActAssert,
  'tdd-test-doubles-stubs-mocks-and-fakes': tddTestDoublesStubsMocksAndFakes,
  'tdd-testing-at-the-edges-time-randomness-and-files': tddTestingAtTheEdgesTimeRandomnessAndFiles,
  'tdd-test-driving-a-bug-fix': tddTestDrivingABugFix,
  'tdd-outside-in-tdd': tddOutsideInTdd,
  'tdd-when-tdd-is-hard-and-what-to-do': tddWhenTddIsHardAndWhatToDo,
  'becoming-a-manager-from-doer-to-manager': becomingAManagerFromDoerToManager,
  'becoming-a-manager-delegating-well': becomingAManagerDelegatingWell,
  'becoming-a-manager-prioritising-and-saying-no': becomingAManagerPrioritisingAndSayingNo,
  'ddd-what-ddd-is-for': dddWhatDddIsFor,
  'ddd-ubiquitous-language': dddUbiquitousLanguage,
  'ddd-bounded-contexts-and-context-maps': dddBoundedContextsAndContextMaps,
  'ddd-entities-and-value-objects': dddEntitiesAndValueObjects,
  'ddd-aggregates-and-invariants': dddAggregatesAndInvariants,
  'ddd-repositories-and-domain-services': dddRepositoriesAndDomainServices,
  'ddd-domain-events': dddDomainEvents,
  'ddd-hexagonal-architecture-ports-and-adapters': dddHexagonalArchitecturePortsAndAdapters,
  'ddd-anti-corruption-layers': dddAntiCorruptionLayers,
  'ddd-when-ddd-is-overkill': dddWhenDddIsOverkill,
  'design-patterns-what-patterns-are-and-aren-t': designPatternsWhatPatternsAreAndArenT,
  'design-patterns-strategy': designPatternsStrategy,
  'design-patterns-observer': designPatternsObserver,
  'design-patterns-decorator': designPatternsDecorator,
  'design-patterns-adapter': designPatternsAdapter,
  'design-patterns-factory': designPatternsFactory,
  'design-patterns-command': designPatternsCommand,
  'design-patterns-state': designPatternsState,
  'design-patterns-patterns-the-pythonic-way': designPatternsPatternsThePythonicWay,
  'design-patterns-choosing-a-pattern-and-avoiding-pattern-overload':
    designPatternsChoosingAPatternAndAvoidingPatternOverload,
  'mentoring-and-growing-people-mentor-coach-or-sponsor': mentoringAndGrowingPeopleMentorCoachOrSponsor,
  'mentoring-and-growing-people-listening-and-asking-great-questions':
    mentoringAndGrowingPeopleListeningAndAskingGreatQuestions,
  'mentoring-and-growing-people-building-a-growth-plan': mentoringAndGrowingPeopleBuildingAGrowthPlan,
  'api-design-what-makes-a-good-api': apiDesignWhatMakesAGoodApi,
  'api-design-resources-and-urls': apiDesignResourcesAndUrls,
  'api-design-http-methods-and-status-codes': apiDesignHttpMethodsAndStatusCodes,
  'api-design-request-and-response-shapes': apiDesignRequestAndResponseShapes,
  'api-design-errors-that-help': apiDesignErrorsThatHelp,
  'api-design-pagination-filtering-and-sorting': apiDesignPaginationFilteringAndSorting,
  'api-design-idempotency-and-safe-retries': apiDesignIdempotencyAndSafeRetries,
  'api-design-versioning-and-breaking-changes': apiDesignVersioningAndBreakingChanges,
  'api-design-contracts-with-openapi': apiDesignContractsWithOpenapi,
  'api-design-choosing-an-api-style': apiDesignChoosingAnApiStyle,
  'terraform-what-is-infrastructure-as-code': terraformWhatIsInfrastructureAsCode,
  'terraform-providers-resources-state': terraformProvidersResourcesState,
  'terraform-plan-apply': terraformPlanApply,
  'command-line-what-is-the-shell': commandLineWhatIsTheShell,
  'command-line-finding-your-way': commandLineFindingYourWay,
  'command-line-files-folders': commandLineFilesFolders,
  'command-line-environment-variables-path': commandLineEnvironmentVariablesPath,
  'command-line-your-first-shell-script': commandLineYourFirstShellScript,
  'command-line-reading-files': commandLineReadingFiles,
  'command-line-pipes-redirection': commandLinePipesRedirection,
  'command-line-searching': commandLineSearching,
  'command-line-text-tools': commandLineTextTools,
  'command-line-permissions-ownership': commandLinePermissionsOwnership,
  'command-line-processes-jobs': commandLineProcessesJobs,
  'networking-for-developers-firewalls-nat': networkingForDevelopersFirewallsNat,
  'networking-for-developers-debugging-connections': networkingForDevelopersDebuggingConnections,
  'networking-for-developers-dns': networkingForDevelopersDns,
  'networking-for-developers-http-over-the-wire': networkingForDevelopersHttpOverTheWire,
  'networking-for-developers-tls-https': networkingForDevelopersTlsHttps,
  'difficult-conversations-why-conversations-get-difficult': difficultConversationsWhyConversationsGetDifficult,
  'difficult-conversations-preparing-for-a-hard-conversation': difficultConversationsPreparingForAHardConversation,
  'difficult-conversations-delivering-bad-news': difficultConversationsDeliveringBadNews,
  'managing-performance-what-good-performance-looks-like': managingPerformanceWhatGoodPerformanceLooksLike,
  'managing-performance-cant-or-wont-finding-the-cause': managingPerformanceCantOrWontFindingTheCause,
  'managing-performance-ratings-and-calibration': managingPerformanceRatingsAndCalibration,
  'hiring-and-onboarding-structured-interview-questions': hiringAndOnboardingStructuredInterviewQuestions,
  'hiring-and-onboarding-making-the-decision': hiringAndOnboardingMakingTheDecision,
  'hiring-and-onboarding-the-first-two-weeks': hiringAndOnboardingTheFirstTwoWeeks,
  'running-great-meetings-facilitating-the-room': runningGreatMeetingsFacilitatingTheRoom,
  'running-great-meetings-making-decisions-in-meetings': runningGreatMeetingsMakingDecisionsInMeetings,
  'running-great-meetings-running-a-retrospective': runningGreatMeetingsRunningARetrospective,
  'making-good-decisions-why-decisions-get-stuck': makingGoodDecisionsWhyDecisionsGetStuck,
  'making-good-decisions-one-way-and-two-way-doors': makingGoodDecisionsOneWayAndTwoWayDoors,
  'making-good-decisions-who-decides': makingGoodDecisionsWhoDecides,
  'communicating-clearly-why-messages-go-wrong': communicatingClearlyWhyMessagesGoWrong,
  'communicating-clearly-point-first': communicatingClearlyPointFirst,
  'communicating-clearly-writing-plainly': communicatingClearlyWritingPlainly,
  'setting-direction-direction-before-plans': settingDirectionDirectionBeforePlans,
  'setting-direction-a-vision-people-can-picture': settingDirectionAVisionPeopleCanPicture,
  'setting-direction-diagnosing-the-challenge': settingDirectionDiagnosingTheChallenge,
  'leading-leaders-from-team-lead-to-leader-of-leads': leadingLeadersFromTeamLeadToLeaderOfLeads,
  'leading-leaders-helping-a-new-lead-start-well': leadingLeadersHelpingANewLeadStartWell,
  'leading-leaders-handing-over-a-whole-area': leadingLeadersHandingOverAWholeArea,
  'building-high-performing-teams-what-makes-a-team-work': buildingHighPerformingTeamsWhatMakesATeamWork,
  'building-high-performing-teams-psychological-safety': buildingHighPerformingTeamsPsychologicalSafety,
  'building-high-performing-teams-how-teams-grow': buildingHighPerformingTeamsHowTeamsGrow,
  'leading-through-change-why-change-is-hard': leadingThroughChangeWhyChangeIsHard,
  'leading-through-change-the-change-curve': leadingThroughChangeTheChangeCurve,
  'leading-through-change-making-change-stick': leadingThroughChangeMakingChangeStick,
  'influencing-and-stakeholder-management-mapping-your-stakeholders':
    influencingAndStakeholderManagementMappingYourStakeholders,
  'influencing-and-stakeholder-management-negotiating': influencingAndStakeholderManagementNegotiating,
  'influencing-and-stakeholder-management-presenting-to-senior-people':
    influencingAndStakeholderManagementPresentingToSeniorPeople,
  'wellbeing-and-resilience-why-wellbeing-is-part-of-the-job': wellbeingAndResilienceWhyWellbeingIsPartOfTheJob,
  'wellbeing-and-resilience-burnout': wellbeingAndResilienceBurnout,
  'wellbeing-and-resilience-building-team-resilience': wellbeingAndResilienceBuildingTeamResilience,
  'planning-and-delivering-work-agreeing-why-and-what-done-means': planningAndDeliveringWorkAgreeingWhyAndWhatDoneMeans,
  'planning-and-delivering-work-estimating-honestly': planningAndDeliveringWorkEstimatingHonestly,
  'planning-and-delivering-work-a-plan-people-can-see': planningAndDeliveringWorkAPlanPeopleCanSee,
  'money-and-metrics-for-managers-how-the-cafe-makes-money': moneyAndMetricsForManagersHowTheCafeMakesMoney,
  'money-and-metrics-for-managers-reading-a-profit-and-loss': moneyAndMetricsForManagersReadingAProfitAndLoss,
  'money-and-metrics-for-managers-costs-margins-and-break-even': moneyAndMetricsForManagersCostsMarginsAndBreakEven,
  'secure-coding-thinking-like-an-attacker': secureCodingThinkingLikeAnAttacker,
  'secure-coding-never-trust-input': secureCodingNeverTrustInput,
  'secure-coding-injection': secureCodingInjection,
  'secure-coding-passwords-and-authentication': secureCodingPasswordsAndAuthentication,
  'secure-coding-access-control': secureCodingAccessControl,
  'secure-coding-secrets-and-configuration': secureCodingSecretsAndConfiguration,
  'secure-coding-cross-site-scripting-and-output-encoding': secureCodingCrossSiteScriptingAndOutputEncoding,
  'secure-coding-rate-limits-and-abuse': secureCodingRateLimitsAndAbuse,
  'secure-coding-dependencies-and-supply-chain': secureCodingDependenciesAndSupplyChain,
  'secure-coding-secure-by-default': secureCodingSecureByDefault,
  'data-structures-and-algorithms-searching-and-sorting': dataStructuresAndAlgorithmsSearchingAndSorting,
  'data-structures-and-algorithms-why-data-structures-matter': dataStructuresAndAlgorithmsWhyDataStructuresMatter,
  'data-structures-and-algorithms-big-o-in-plain-english': dataStructuresAndAlgorithmsBigOInPlainEnglish,
  'data-structures-and-algorithms-stacks-and-queues': dataStructuresAndAlgorithmsStacksAndQueues,
  'data-structures-and-algorithms-recursion': dataStructuresAndAlgorithmsRecursion,
  'networking-for-developers-proxies-reverse-proxies': networkingForDevelopersProxiesReverseProxies,
  'networking-for-developers-load-balancers': networkingForDevelopersLoadBalancers,
  'networking-for-developers-how-networks-fit-together': networkingForDevelopersHowNetworksFitTogether,
  'networking-for-developers-ip-addresses-subnets': networkingForDevelopersIpAddressesSubnets,
  'networking-for-developers-tcp-udp-ports': networkingForDevelopersTcpUdpPorts,
  'http-and-curl-how-the-web-talks': httpAndCurlHowTheWebTalks,
  'http-and-curl-anatomy-of-an-http-request': httpAndCurlAnatomyOfAnHttpRequest,
  'http-and-curl-methods-status-codes': httpAndCurlMethodsStatusCodes,
  'http-and-curl-headers-content-types': httpAndCurlHeadersContentTypes,
  'software-architecture-styles-what-is-software-architecture': softwareArchitectureStylesWhatIsSoftwareArchitecture,
  'software-architecture-styles-quality-attributes-and-trade-offs':
    softwareArchitectureStylesQualityAttributesAndTradeOffs,
  'software-architecture-styles-layered-architecture': softwareArchitectureStylesLayeredArchitecture,
  'software-architecture-styles-the-monolith': softwareArchitectureStylesTheMonolith,
  'software-architecture-styles-the-modular-monolith': softwareArchitectureStylesTheModularMonolith,
  'software-architecture-styles-microservices': softwareArchitectureStylesMicroservices,
  'software-architecture-styles-how-services-talk': softwareArchitectureStylesHowServicesTalk,
  'software-architecture-styles-data-ownership-and-splitting-a-database':
    softwareArchitectureStylesDataOwnershipAndSplittingADatabase,
  'software-architecture-styles-evolving-an-architecture': softwareArchitectureStylesEvolvingAnArchitecture,
  'software-architecture-styles-recording-decisions-adrs-and-c4-diagrams':
    softwareArchitectureStylesRecordingDecisionsAdrsAndC4Diagrams,
  'terraform-terraform-in-ci-cd': terraformTerraformInCiCd,
  'terraform-drift-import-refactoring': terraformDriftImportRefactoring,
  'terraform-variables-outputs-locals': terraformVariablesOutputsLocals,
  'terraform-data-sources-dependencies': terraformDataSourcesDependencies,
  'terraform-modules': terraformModules,
  'terraform-remote-state-locking': terraformRemoteStateLocking,
  'terraform-terraform-in-the-cloud': terraformTerraformInTheCloud,
  'terraform-workspaces-environments': terraformWorkspacesEnvironments,
  'aws-cdk-what-is-the-aws-cdk': awsCdkWhatIsTheAwsCdk,
  'aws-cdk-apps-stacks-constructs': awsCdkAppsStacksConstructs,
  'aws-cdk-cdk-in-ci-cd': awsCdkCdkInCiCd,
  'aws-cdk-refactoring-importing': awsCdkRefactoringImporting,
  'aws-cdk-the-cafe-in-the-cloud': awsCdkTheCafeInTheCloud,
  'data-structures-and-algorithms-lists-and-arrays': dataStructuresAndAlgorithmsListsAndArrays,
  'data-structures-and-algorithms-dictionaries-sets-and-hashing': dataStructuresAndAlgorithmsDictionariesSetsAndHashing,
  'observability-alerts-that-matter': observabilityAlertsThatMatter,
  'observability-debugging-production-with-telemetry': observabilityDebuggingProductionWithTelemetry,
  'observability-following-a-request-across-services': observabilityFollowingARequestAcrossServices,
  'observability-opentelemetry': observabilityOpentelemetry,
  'observability-what-to-measure': observabilityWhatToMeasure,
  'observability-traces-and-spans': observabilityTracesAndSpans,
  'observability-why-observability': observabilityWhyObservability,
  'observability-logs-that-help': observabilityLogsThatHelp,
  'observability-log-context-and-correlation-ids': observabilityLogContextAndCorrelationIds,
  'observability-metrics': observabilityMetrics,
  'data-structures-and-algorithms-choosing-the-right-structure': dataStructuresAndAlgorithmsChoosingTheRightStructure,
  'http-and-curl-cors': httpAndCurlCors,
  'http-and-curl-authentication-on-the-wire': httpAndCurlAuthenticationOnTheWire,
  'http-and-curl-cookies-sessions': httpAndCurlCookiesSessions,
  'http-and-curl-caching-conditional-requests': httpAndCurlCachingConditionalRequests,
  'data-structures-and-algorithms-trees': dataStructuresAndAlgorithmsTrees,
  'data-structures-and-algorithms-graphs': dataStructuresAndAlgorithmsGraphs,
  'http-and-curl-curl-in-depth': httpAndCurlCurlInDepth,
  'http-and-curl-calling-apis-from-the-shell': httpAndCurlCallingApisFromTheShell,
  'nginx-and-https-what-nginx-does': nginxAndHttpsWhatNginxDoes,
  'nginx-and-https-serving-static-files': nginxAndHttpsServingStaticFiles,
  'nginx-and-https-reverse-proxying-the-sample-app': nginxAndHttpsReverseProxyingTheSampleApp,
  'nginx-and-https-location-blocks-routing': nginxAndHttpsLocationBlocksRouting,
  'nginx-and-https-https-with-your-own-certificate': nginxAndHttpsHttpsWithYourOwnCertificate,
  'nginx-and-https-real-certificates-lets-encrypt-acme': nginxAndHttpsRealCertificatesLetsEncryptAcme,
  'nginx-and-https-load-balancing-health-checks': nginxAndHttpsLoadBalancingHealthChecks,
  'nginx-and-https-caching-compression': nginxAndHttpsCachingCompression,
  'nginx-and-https-rate-limits-security-headers': nginxAndHttpsRateLimitsSecurityHeaders,
  'nginx-and-https-logs-troubleshooting': nginxAndHttpsLogsTroubleshooting,
  'sql-and-postgresql-why-databases': sqlAndPostgresqlWhyDatabases,
  'sql-and-postgresql-tables-rows-types': sqlAndPostgresqlTablesRowsTypes,
  'databases-and-data-modelling-why-databases': databasesAndDataModellingWhyDatabases,
  'databases-and-data-modelling-tables-rows-and-keys': databasesAndDataModellingTablesRowsAndKeys,
  'clean-code-why-readability-matters': cleanCodeWhyReadabilityMatters,
  'clean-code-names-that-explain': cleanCodeNamesThatExplain,
  'debugging-and-troubleshooting-a-debugging-mindset': debuggingAndTroubleshootingADebuggingMindset,
  'debugging-and-troubleshooting-reading-error-messages-and-stack-traces':
    debuggingAndTroubleshootingReadingErrorMessagesAndStackTraces,
  'sql-and-postgresql-changing-data': sqlAndPostgresqlChangingData,
  'sql-and-postgresql-users-roles-permissions': sqlAndPostgresqlUsersRolesPermissions,
  'sql-and-postgresql-joins': sqlAndPostgresqlJoins,
  'sql-and-postgresql-grouping-aggregates': sqlAndPostgresqlGroupingAggregates,
  'sql-and-postgresql-querying-with-select': sqlAndPostgresqlQueryingWithSelect,
  'sql-and-postgresql-filtering-sorting-limiting': sqlAndPostgresqlFilteringSortingLimiting,
  'sql-and-postgresql-backup-restore': sqlAndPostgresqlBackupRestore,
  'sql-and-postgresql-explain-indexes-in-postgresql': sqlAndPostgresqlExplainIndexesInPostgresql,
  'databases-and-data-modelling-transactions-and-acid': databasesAndDataModellingTransactionsAndAcid,
  'databases-and-data-modelling-isolation-and-lost-updates': databasesAndDataModellingIsolationAndLostUpdates,
  'clean-code-small-focused-functions': cleanCodeSmallFocusedFunctions,
  'clean-code-comments-docstrings-and-self-explaining-code': cleanCodeCommentsDocstringsAndSelfExplainingCode,
  'clean-code-formatting-and-linters': cleanCodeFormattingAndLinters,
  'clean-code-type-hints-for-readers': cleanCodeTypeHintsForReaders,
  'clean-code-handling-errors-cleanly': cleanCodeHandlingErrorsCleanly,
  'clean-code-spotting-code-smells': cleanCodeSpottingCodeSmells,
  'debugging-and-troubleshooting-reproducing-the-bug': debuggingAndTroubleshootingReproducingTheBug,
  'debugging-and-troubleshooting-print-debugging-and-logging': debuggingAndTroubleshootingPrintDebuggingAndLogging,
  'sql-and-postgresql-jsonb-full-text-search': sqlAndPostgresqlJsonbFullTextSearch,
  'databases-and-data-modelling-modelling-the-cafe': databasesAndDataModellingModellingTheCafe,
  'databases-and-data-modelling-querying-with-sql': databasesAndDataModellingQueryingWithSql,
  'databases-and-data-modelling-normalisation': databasesAndDataModellingNormalisation,
  'databases-and-data-modelling-indexes': databasesAndDataModellingIndexes,
  'debugging-and-troubleshooting-finding-the-commit-with-git-bisect':
    debuggingAndTroubleshootingFindingTheCommitWithGitBisect,
  'debugging-and-troubleshooting-bugs-that-hide': debuggingAndTroubleshootingBugsThatHide,
  'debugging-and-troubleshooting-debugging-code-you-didnt-write': debuggingAndTroubleshootingDebuggingCodeYouDidntWrite,
  'debugging-and-troubleshooting-after-the-fix': debuggingAndTroubleshootingAfterTheFix,
  'debugging-and-troubleshooting-stepping-through-with-pdb': debuggingAndTroubleshootingSteppingThroughWithPdb,
  'debugging-and-troubleshooting-narrowing-it-down': debuggingAndTroubleshootingNarrowingItDown,
  'databases-and-data-modelling-migrations': databasesAndDataModellingMigrations,
  'databases-and-data-modelling-sql-or-nosql': databasesAndDataModellingSqlOrNosql,
  'clean-code-keep-it-simple': cleanCodeKeepItSimple,
  'clean-code-code-thats-easy-to-review': cleanCodeCodeThatsEasyToReview,
  'redis-and-caching-why-cache': redisAndCachingWhyCache,
  'redis-and-caching-redis-basics': redisAndCachingRedisBasics,
  'functional-programming-concepts-what-is-functional-programming':
    functionalProgrammingConceptsWhatIsFunctionalProgramming,
  'functional-programming-concepts-pure-functions': functionalProgrammingConceptsPureFunctions,
  'concurrency-and-async-why-concurrency': concurrencyAndAsyncWhyConcurrency,
  'concurrency-and-async-threads': concurrencyAndAsyncThreads,
  'monitoring-with-prometheus-and-grafana-from-principles-to-a-stack':
    monitoringWithPrometheusAndGrafanaFromPrinciplesToAStack,
  'monitoring-with-prometheus-and-grafana-collecting-logs-with-loki':
    monitoringWithPrometheusAndGrafanaCollectingLogsWithLoki,
  'ci-cd-with-github-actions-what-is-ci-cd': ciCdWithGitHubActionsWhatIsCiCd,
  'ci-cd-with-github-actions-workflows-jobs-steps': ciCdWithGitHubActionsWorkflowsJobsSteps,
  'helm-and-gitops-why-package-kubernetes-apps': helmAndGitopsWhyPackageKubernetesApps,
  'helm-and-gitops-charts-releases-repositories': helmAndGitopsChartsReleasesRepositories,
  'functional-programming-concepts-immutability': functionalProgrammingConceptsImmutability,
  'functional-programming-concepts-functions-as-values': functionalProgrammingConceptsFunctionsAsValues,
  'functional-programming-concepts-higher-order-functions': functionalProgrammingConceptsHigherOrderFunctions,
  'functional-programming-concepts-comprehensions-and-generators':
    functionalProgrammingConceptsComprehensionsAndGenerators,
  'functional-programming-concepts-closures-and-partial-application':
    functionalProgrammingConceptsClosuresAndPartialApplication,
  'functional-programming-concepts-composition-and-pipelines': functionalProgrammingConceptsCompositionAndPipelines,
  'redis-and-caching-cache-invalidation': redisAndCachingCacheInvalidation,
  'redis-and-caching-pub-sub-streams': redisAndCachingPubSubStreams,
  'redis-and-caching-rate-limiting-counters': redisAndCachingRateLimitingCounters,
  'functional-programming-concepts-lazy-evaluation-with-itertools':
    functionalProgrammingConceptsLazyEvaluationWithItertools,
  'functional-programming-concepts-functional-core-imperative-shell':
    functionalProgrammingConceptsFunctionalCoreImperativeShell,
  'redis-and-caching-data-types': redisAndCachingDataTypes,
  'redis-and-caching-expiry-eviction': redisAndCachingExpiryEviction,
  'redis-and-caching-caching-patterns': redisAndCachingCachingPatterns,
  'concurrency-and-async-race-conditions': concurrencyAndAsyncRaceConditions,
  'concurrency-and-async-locks-and-deadlocks': concurrencyAndAsyncLocksAndDeadlocks,
  'concurrency-and-async-producers-consumers-and-queues': concurrencyAndAsyncProducersConsumersAndQueues,
  'redis-and-caching-persistence-durability': redisAndCachingPersistenceDurability,
  'redis-and-caching-redis-in-production': redisAndCachingRedisInProduction,
  'concurrency-and-async-processes-and-the-gil': concurrencyAndAsyncProcessesAndTheGil,
  'concurrency-and-async-executors-with-concurrent-futures': concurrencyAndAsyncExecutorsWithConcurrentFutures,
  'concurrency-and-async-async-and-await': concurrencyAndAsyncAsyncAndAwait,
  'monitoring-with-prometheus-and-grafana-metrics-prometheus': monitoringWithPrometheusAndGrafanaMetricsPrometheus,
  'monitoring-with-prometheus-and-grafana-promql-basics': monitoringWithPrometheusAndGrafanaPromqlBasics,
  'monitoring-with-prometheus-and-grafana-dashboards-with-grafana':
    monitoringWithPrometheusAndGrafanaDashboardsWithGrafana,
  'concurrency-and-async-async-in-practice': concurrencyAndAsyncAsyncInPractice,
  'concurrency-and-async-choosing-a-concurrency-model': concurrencyAndAsyncChoosingAConcurrencyModel,
  'monitoring-with-prometheus-and-grafana-alerting-with-alertmanager':
    monitoringWithPrometheusAndGrafanaAlertingWithAlertmanager,
  'monitoring-with-prometheus-and-grafana-traces-with-tempo': monitoringWithPrometheusAndGrafanaTracesWithTempo,
  'monitoring-with-prometheus-and-grafana-the-opentelemetry-collector':
    monitoringWithPrometheusAndGrafanaTheOpentelemetryCollector,
  'ci-cd-with-github-actions-triggers-events': ciCdWithGitHubActionsTriggersEvents,
  'ci-cd-with-github-actions-running-tests-on-every-push': ciCdWithGitHubActionsRunningTestsOnEveryPush,
  'ci-cd-with-github-actions-matrix-builds-caching': ciCdWithGitHubActionsMatrixBuildsCaching,
  'monitoring-with-prometheus-and-grafana-the-stack-on-kubernetes':
    monitoringWithPrometheusAndGrafanaTheStackOnKubernetes,
  'monitoring-with-prometheus-and-grafana-slos-burn-rate-alerts-in-practice':
    monitoringWithPrometheusAndGrafanaSlosBurnRateAlertsInPractice,
  'helm-and-gitops-installing-upgrading-releases': helmAndGitopsInstallingUpgradingReleases,
  'helm-and-gitops-writing-your-first-chart': helmAndGitopsWritingYourFirstChart,
  'helm-and-gitops-templates-values': helmAndGitopsTemplatesValues,
  'ci-cd-with-github-actions-secrets-variables': ciCdWithGitHubActionsSecretsVariables,
  'ci-cd-with-github-actions-building-pushing-a-docker-image': ciCdWithGitHubActionsBuildingPushingADockerImage,
  'ci-cd-with-github-actions-artifacts-reusable-workflows': ciCdWithGitHubActionsArtifactsReusableWorkflows,
  'ci-cd-with-github-actions-environments-approvals-deployments': ciCdWithGitHubActionsEnvironmentsApprovalsDeployments,
  'ci-cd-with-github-actions-securing-your-pipelines': ciCdWithGitHubActionsSecuringYourPipelines,
  'helm-and-gitops-dependencies-hooks': helmAndGitopsDependenciesHooks,
  'helm-and-gitops-what-is-gitops': helmAndGitopsWhatIsGitops,
  'helm-and-gitops-argo-cd-basics': helmAndGitopsArgoCdBasics,
  'helm-and-gitops-promoting-between-environments': helmAndGitopsPromotingBetweenEnvironments,
  'helm-and-gitops-rollbacks-drift': helmAndGitopsRollbacksDrift,
  'oop-what-is-object-oriented-programming': oopWhatIsObjectOrientedProgramming,
  'oop-classes-and-objects': oopClassesAndObjects,
  'oop-methods-and-behaviour': oopMethodsAndBehaviour,
  'oop-encapsulation': oopEncapsulation,
  'oop-inheritance': oopInheritance,
  'oop-polymorphism-and-duck-typing': oopPolymorphismAndDuckTyping,
  'oop-abstraction-with-abcs-and-protocols': oopAbstractionWithAbcsAndProtocols,
  'oop-composition-over-inheritance': oopCompositionOverInheritance,
  'oop-special-methods-and-dataclasses': oopSpecialMethodsAndDataclasses,
  'oop-when-oop-helps-and-when-it-doesnt': oopWhenOopHelpsAndWhenItDoesnt,
  'aws-cdk-bootstrap-first-deploy': awsCdkBootstrapFirstDeploy,
  'aws-cdk-props-outputs-cross-stack-references': awsCdkPropsOutputsCrossStackReferences,
  'aws-cdk-lambda-functions-api-gateway': awsCdkLambdaFunctionsApiGateway,
  'aws-cdk-dynamodb-permissions': awsCdkDynamodbPermissions,
  'aws-cdk-testing-your-infrastructure': awsCdkTestingYourInfrastructure,
  'aws-cdk-writing-your-own-constructs': awsCdkWritingYourOwnConstructs,
  'aws-cdk-aspects-cdk-nag': awsCdkAspectsCdkNag,
  'aws-cdk-environments-configuration': awsCdkEnvironmentsConfiguration,
  'bash-scripting-from-commands-to-scripts': bashScriptingFromCommandsToScripts,
  'bash-scripting-variables-quoting': bashScriptingVariablesQuoting,
  'bash-scripting-conditions-case': bashScriptingConditionsCase,
  'bash-scripting-loops': bashScriptingLoops,
  'bash-scripting-functions': bashScriptingFunctions,
  'bash-scripting-arguments-options': bashScriptingArgumentsOptions,
  'bash-scripting-exit-codes-failing-safely': bashScriptingExitCodesFailingSafely,
  'bash-scripting-arrays-heredocs-reading-files': bashScriptingArraysHeredocsReadingFiles,
  'bash-scripting-linting-testing-scripts': bashScriptingLintingTestingScripts,
  'ai-agents-and-tool-use-the-model-context-protocol-mcp': aiAgentsAndToolUseTheModelContextProtocolMcp,
  'ai-agents-and-tool-use-the-agent-loop': aiAgentsAndToolUseTheAgentLoop,
  'langgraph-state-and-reducers': langgraphStateAndReducers,
  'langgraph-checkpoints-and-threads': langgraphCheckpointsAndThreads,
  'langgraph-subgraphs-and-multi-agent-teams': langgraphSubgraphsAndMultiAgentTeams,
  'bash-scripting-automating-cafe-jobs': bashScriptingAutomatingCafeJobs,
  'how-llms-work-predicting-the-next-token': howLlmsWorkPredictingTheNextToken,
  'how-llms-work-context-windows': howLlmsWorkContextWindows,
  'how-llms-work-embeddings-and-meaning': howLlmsWorkEmbeddingsAndMeaning,
  'building-with-llms-tool-calling': buildingWithLlmsToolCalling,
  'retrieval-augmented-generation-embeddings-and-vector-search': ragEmbeddingsAndVectorSearch,
  'retrieval-augmented-generation-building-the-retrieval-pipeline': ragBuildingTheRetrievalPipeline,
} as const satisfies Record<string, SceneMeta>;

export type SceneId = keyof typeof sceneManifest;

/** The static fallback picture for a Scene, e.g. to use as a Cheatsheet diagram. */
export function sceneFallback(id: SceneId): SceneMeta['fallback'] {
  return sceneManifest[id].fallback;
}

export function isSceneId(id: string): id is SceneId {
  return Object.hasOwn(sceneManifest, id);
}
