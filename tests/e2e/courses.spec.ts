import { courseContentSuite, hiddenCourseSuite } from './course-suite';

/**
 * Every Course's content (#113–#126, #79–#99, #100–#112, #127–#139, #223–#237, #207–#220, #238–#252, #273–#286, #254–#267, #353–#381, #298–#337, #301–#323, #332–#336, #385–#406, #589–#606, #399–#476, #608–#628, #572–#588, #747–#762, #830–#844, #845–#859, #815–#829, #911–#925, #881–#895, #866–#880, #931–#945): the Course page, each Lesson's Overview, clip
 * fallback and Terminal Labs (run to the end), the Course Quiz across every Lesson pool and the Cheatsheet PDFs. Unreleased Courses must
 * stay hidden (#100); their content suites run only in a preview build that includes them.
 */

courseContentSuite('docker');
courseContentSuite('git');
courseContentSuite('kubernetes-fundamentals');
courseContentSuite('kubernetes-cloud');
courseContentSuite('kafka');
courseContentSuite('solid');
courseContentSuite('event-driven-architecture');
courseContentSuite('tdd');
courseContentSuite('becoming-a-manager');
courseContentSuite('design-patterns');
courseContentSuite('mentoring-and-growing-people');
courseContentSuite('ddd');
courseContentSuite('command-line');
courseContentSuite('networking-for-developers');
courseContentSuite('difficult-conversations');
courseContentSuite('managing-performance');
courseContentSuite('hiring-and-onboarding');
courseContentSuite('running-great-meetings');
courseContentSuite('building-high-performing-teams');
courseContentSuite('leading-through-change');
courseContentSuite('influencing-and-stakeholder-management');
courseContentSuite('wellbeing-and-resilience');
courseContentSuite('communicating-clearly');
courseContentSuite('making-good-decisions');
courseContentSuite('planning-and-delivering-work');
courseContentSuite('money-and-metrics-for-managers');
courseContentSuite('setting-direction');
courseContentSuite('leading-leaders');
courseContentSuite('api-design');
courseContentSuite('secure-coding');
courseContentSuite('data-structures-and-algorithms');
courseContentSuite('http-and-curl');
courseContentSuite('databases-and-data-modelling');
courseContentSuite('debugging-and-troubleshooting');
courseContentSuite('clean-code');
courseContentSuite('sql-and-postgresql');
courseContentSuite('terraform');
courseContentSuite('observability');
courseContentSuite('software-architecture-styles');
courseContentSuite('functional-programming-concepts');
courseContentSuite('redis-and-caching');
courseContentSuite('ci-cd-with-github-actions');
courseContentSuite('concurrency-and-async');
courseContentSuite('aws-cdk');
courseContentSuite('bash-scripting');
courseContentSuite('monitoring-with-prometheus-and-grafana');
courseContentSuite('helm-and-gitops');
courseContentSuite('oop');
courseContentSuite('nginx-and-https');
courseContentSuite('how-llms-work');
courseContentSuite('building-with-llms');
courseContentSuite('retrieval-augmented-generation');
courseContentSuite('ai-agents-and-tool-use');
courseContentSuite('langgraph');

hiddenCourseSuite('kubernetes-cloud');
