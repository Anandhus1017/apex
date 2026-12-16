# PROJECT APEX

## Autonomous Enterprise Intelligence & Reliability Platform

**Project Context & Product Specification**

Version: 1.0  
Purpose: Master context document for developers, AI coding agents, UI/UX designers, and engineering contributors.

---

# 1. What Is APEX?

APEX (Autonomous Enterprise Intelligence & Reliability Platform) is an AI-powered infrastructure monitoring, investigation, and reliability platform.

Its purpose is to help engineering teams understand the health of their infrastructure, detect abnormal behaviour, investigate incidents, identify probable root causes, and eventually execute controlled remediation actions.

Modern applications are composed of multiple interconnected components:

- Backend services and APIs
- Databases
- Background workers
- Containers
- Cloud infrastructure
- Message queues
- External integrations
- Distributed services

When one component experiences a problem, it can affect multiple dependent components.

For example:

A background worker starts consuming excessive memory. This increases resource pressure, slows down API requests, causes database connection accumulation, and eventually affects the user experience.

An engineering team may see multiple alerts, logs, metrics, and errors without immediately understanding that they are connected to one underlying problem.

APEX aims to solve this problem by bringing infrastructure observability, incident correlation, AI-assisted investigation, and governed remediation into one platform.

**Core product vision:**

APEX should function as an intelligent engineering operations system that doesn't merely report that something is wrong, but helps understand why it happened, what is affected, what should be done, and whether the problem has actually been resolved.

---

# 2. The Problem APEX Solves

Traditional infrastructure monitoring tools are excellent at collecting and displaying telemetry.

However, engineering teams still need to interpret that information, connect different signals, investigate root causes, decide what action to take, and verify recovery.

Consider this example:

1. API latency begins increasing.
2. CPU utilization on a backend service increases.
3. Database connections begin accumulating.
4. Background jobs take longer to complete.
5. Several alerts are generated.

These may appear to be separate problems.

However, they could all be consequences of one underlying issue.

APEX aims to:

- Monitor infrastructure continuously.
- Detect abnormal resource and application behaviour.
- Identify affected services and resources.
- Deduplicate repeated alerts.
- Correlate related signals.
- Retrieve relevant metrics, logs, and traces.
- Use AI/ML to investigate potential causes.
- Generate evidence-backed explanations.
- Recommend corrective actions.
- Enforce authorization and approval before sensitive actions.
- Execute permitted remediation.
- Verify whether infrastructure has recovered.

The objective is to reduce the manual effort required to understand and resolve infrastructure incidents.

---

# 3. Initial MVP Direction: APEX Monitors Itself

The first phase of APEX will use a self-monitoring approach.

Instead of immediately integrating with arbitrary external enterprise infrastructure, APEX will monitor the infrastructure on which APEX itself runs.

This makes the first implementation achievable while allowing the team to demonstrate real infrastructure monitoring and investigation.

APEX will initially observe its own application environment.

The environment may contain:

- React frontend
- Go Control Plane
- Python Intelligence Service
- PostgreSQL
- Nginx
- Background workers
- Docker containers
- Supporting infrastructure components

These components will generate real telemetry during normal operation and controlled experiments.

APEX will collect and analyze this telemetry to understand its own operational health.

This approach is also known as dogfooding: using the product to solve a real problem within its own development and deployment environment.

## Important distinction

The initial MVP is not intended to be a dashboard displaying fabricated infrastructure metrics.

It should use real telemetry from the deployed APEX environment wherever possible.

Controlled experiments will deliberately introduce failures or performance degradation so that APEX can demonstrate its detection and investigation capabilities.

Mock data may be used during early UI development, but it must be clearly identified as demonstration data and replaced by real API responses as integrations become available.

---

# 4. Product Capabilities

APEX is organized around six major capabilities.

## 4.1 Infrastructure Observability

APEX collects telemetry from monitored infrastructure.

Three important telemetry categories are:

**Metrics**

- CPU utilization
- Memory utilization
- Disk usage
- Network traffic
- Request rates
- API latency
- Error rates
- Database connections
- Container resource consumption

**Logs**

- Application errors
- Service logs
- Database logs
- Worker logs
- Container events
- Runtime exceptions

**Traces**

- Request execution paths
- Service-to-service communication
- Database operation duration
- Slow operations
- Request failures
- Distributed request latency

These signals provide different perspectives on the same infrastructure behaviour.

Metrics show what is happening, logs provide event-level details, and traces show how requests move through the system.

## 4.2 Anomaly Detection

APEX identifies unusual infrastructure behaviour.

Examples:

- Unexpected CPU increases
- Abnormal memory consumption
- Sudden API latency degradation
- Unusual request volume
- Database connection pressure
- Increasing error rates
- Unusual resource utilization patterns

The intelligence layer can use statistical methods and ML models to detect deviations from normal behaviour.

An anomaly does not automatically mean an incident has occurred. Detection thresholds, persistence, context, and severity should influence incident creation.

## 4.3 Incident Management

APEX converts meaningful operational problems into manageable incidents.

An incident should contain information such as:

- Incident ID
- Title
- Description
- Severity
- Status
- Affected service
- Affected resource
- First detected time
- Last updated time
- Related alerts
- Related telemetry
- Investigation status
- Probable root cause
- Recommended action

Possible incident statuses:

- Open
- Investigating
- Identified
- Awaiting Approval
- Remediating
- Monitoring Recovery
- Resolved
- Escalated

Repeated instances of the same alert should not create unlimited duplicate incidents.

APEX should distinguish between alert deduplication and correlation.

**Deduplication:** Identifies repeated copies of the same signal.

**Correlation:** Identifies different signals that may be related to the same underlying incident.

Correlation suggests a relationship; it does not automatically prove a common root cause.

## 4.4 AI-Assisted Investigation

When an incident is created, APEX gathers relevant evidence and sends a structured investigation request to the Intelligence Service.

The intelligence layer may analyze:

- Recent metrics
- Relevant logs
- Distributed traces
- Related alerts
- Historical patterns
- Service relationships
- Recent operational events

It returns structured results containing:

- Investigation summary
- Probable root cause
- Confidence or uncertainty
- Supporting evidence
- Affected components
- Potential impact
- Recommended actions
- Additional investigation suggestions

AI outputs must be treated as hypotheses supported by evidence, not guaranteed facts.

The UI should clearly distinguish observed facts from AI-generated interpretations.

## 4.5 Governed Remediation

APEX should eventually be able to perform selected corrective operations.

Examples:

- Restart an approved worker.
- Restart a designated application container.
- Scale a supported service.
- Execute an approved operational procedure.

Remediation must be controlled.

The Intelligence Service can recommend an action, but it cannot independently authorize or execute arbitrary commands.

The Go Control Plane should enforce:

1. Action validation.
2. Target validation.
3. User authorization.
4. Risk and policy checks.
5. Approval requirements.
6. Execution restrictions.
7. Audit logging.

Only allowlisted operations should be executable.

High-risk actions must require explicit approval.

## 4.6 Recovery Verification

Executing a corrective action does not prove that the problem has been fixed.

APEX must inspect fresh telemetry after remediation.

For example:

- Did CPU utilization return to a normal range?
- Did API latency improve?
- Did the affected worker become healthy?
- Did the error rate decrease?
- Did database connections recover?

If the expected recovery conditions are met, the incident can be resolved.

Otherwise, APEX should continue investigating or escalate the incident.

---

# 5. How APEX Works: End-to-End Data Flow

The intended operational workflow is:

1. APEX infrastructure generates telemetry.
2. OpenTelemetry instrumentation and collectors gather relevant signals.
3. Prometheus stores and evaluates metrics.
4. Loki stores logs.
5. Tempo stores distributed traces.
6. Alerting rules detect relevant abnormal conditions.
7. Alertmanager sends alert notifications to the Go Control Plane.
8. Go validates and processes the alert.
9. Deduplication and correlation determine whether to update an existing incident or create a new one.
10. Evidence Retrieval queries the observability systems for relevant metrics, logs, and traces.
11. Go constructs an investigation request.
12. The Python Intelligence Service analyzes the evidence.
13. The Intelligence Service returns probable causes, explanations, and recommendations.
14. Go validates and stores the investigation results.
15. The frontend displays the incident and investigation.
16. If remediation is supported, Go checks policy and approval requirements.
17. An allowlisted executor performs the approved action.
18. APEX observes fresh telemetry.
19. Recovery verification determines whether the incident can be resolved.

## Important architectural detail: Alert versus Evidence

An Alertmanager webhook does not normally contain all the telemetry required for investigation.

It primarily carries alert information, such as:

- Alert name
- Severity
- Labels
- Annotations
- Affected instance
- Timestamp
- Fingerprint
- Alert status

The Go Control Plane independently retrieves supporting evidence from Prometheus, Loki, and Tempo.

Remember:

- Alert = What happened?
- Evidence retrieval = What was happening around it?
- Intelligence = Why might it have happened, and what should we do?

---

# 6. System Architecture

The initial architecture consists of the following major components.

## 6.1 Frontend — React + TypeScript

The frontend is the primary user interface for APEX.

It provides an operational control panel through which engineers can:

- Understand overall infrastructure health.
- Monitor resource utilization.
- View monitored services.
- Inspect incidents.
- Investigate problems.
- Review AI findings.
- Review recommended actions.
- Manage remediation approvals when implemented.
- View recovery status.

The frontend communicates with the backend through versioned REST APIs.

Recommended frontend technologies:

- React
- TypeScript
- Tailwind CSS
- React Router
- A charting library
- A suitable API data-fetching library

The UI should be modular and should not depend on hardcoded mock data after the real API integrations are available.

## 6.2 Go — Operational Control Plane

Go is responsible for the core operational logic of APEX.

It acts as the central coordinator between telemetry systems, the Intelligence Service, the database, and the frontend.

Its responsibilities include:

**API Layer**

- REST API endpoints
- Authentication and authorization
- Request validation
- Response formatting

**Alert Receiver**

- Accept Alertmanager webhooks.
- Validate incoming alert payloads.
- Extract alert metadata.

**Deduplication**

- Identify repeated alerts.
- Prevent duplicate incident creation.

**Correlation Engine**

- Identify potentially related signals.
- Group related alerts.
- Associate signals with existing incidents.

**Incident Manager**

- Create incidents.
- Update incident state.
- Manage incident lifecycle.
- Store affected services and related signals.

**Evidence Retrieval**

- Query Prometheus.
- Query Loki.
- Query Tempo.
- Normalize collected evidence.
- Apply relevant time windows.

**Investigation Orchestrator**

- Construct intelligence requests.
- Communicate with the Python API.
- Handle timeouts and failures.
- Validate intelligence responses.
- Persist investigation results.

**Policy and Approval Manager**

- Validate remediation actions.
- Enforce authorization.
- Manage human approvals.
- Track approval status.

**Remediation Executor**

- Execute allowlisted operations.
- Validate target and action.
- Record execution results.

**Recovery Verification**

- Observe fresh telemetry.
- Check expected recovery conditions.
- Resolve or escalate incidents.

**Audit Logger**

- Record incident state transitions.
- Record approvals.
- Record remediation attempts.
- Record execution results and failures.

These are logical modules of the Go Control Plane, not necessarily separate deployable microservices.

For the MVP, prefer a modular monolith rather than splitting every module into its own service.

## 6.3 Python — Intelligence Service

The ML team owns the intelligence layer.

It may use Python and FastAPI to expose investigation and ML capabilities.

Responsibilities may include:

- Anomaly detection.
- Statistical analysis.
- Time-series analysis.
- Prediction.
- Root cause analysis.
- Evidence interpretation.
- AI-assisted investigation.
- Recommendation generation.

The Intelligence Service should expose structured APIs.

The Go Control Plane should communicate with it through defined request and response contracts.

The intelligence service should not independently change incident states or execute infrastructure remediation.

## 6.4 PostgreSQL — Application Database

PostgreSQL stores APEX application data.

Examples:

- Users and application accounts.
- Organizations and workspaces, when implemented.
- Monitored services.
- Resource registrations.
- Incidents.
- Alert associations.
- Investigation results.
- Remediation requests.
- Approvals.
- Audit records.
- Configuration metadata.

PostgreSQL is not intended to replace the dedicated observability stores.

Metrics, logs, and traces should remain in their respective observability systems.

## 6.5 Observability Stack

**OpenTelemetry**

- Instrumentation and telemetry collection.
- Standardized telemetry pipeline.
- Collection and forwarding.

**Prometheus**

- Metrics collection and storage.
- Querying.
- Alert rule evaluation.

**Alertmanager**

- Alert routing.
- Grouping and notification.
- Webhook delivery to Go.

**Loki**

- Centralized log storage and querying.

**Tempo**

- Distributed trace storage and querying.

**Grafana**

- Observability visualization and exploration.

## 6.6 Deployment Infrastructure

The first deployment can use Docker Compose.

The environment may contain:

- Go Control Plane container.
- Python Intelligence container.
- React frontend served through Nginx.
- PostgreSQL container.
- Prometheus.
- Alertmanager.
- Loki.
- Tempo.
- OpenTelemetry Collector.
- Grafana.
- Test workloads.

AWS EC2 can be used for deployment when appropriate.

A local Docker Compose environment can be used during development.

---

# 7. Frontend Product Specification

The frontend should be designed as a professional engineering operations control panel.

It is not a generic SaaS dashboard, analytics application, or AI chatbot.

The primary user is an engineer or infrastructure operator who needs to understand infrastructure health and investigate operational incidents.

## Design Direction

The interface should feel:

- Professional.
- Technical.
- Modern.
- Information-dense but readable.
- Reliable.
- Operationally focused.
- Appropriate for enterprise engineering teams.

A dark-first visual theme is recommended.

Use clear visual hierarchy and restrained colors.

Avoid unnecessary gradients, excessive glass effects, decorative animations, oversized cards, and generic AI-themed visuals.

Use status colors consistently:

- Green: Healthy / Recovered.
- Yellow or amber: Warning / Attention required.
- Orange: High severity / Degraded.
- Red: Critical / Failure.
- Blue: Informational / Investigating.
- Gray: Unknown / Inactive.

Color must never be the only way to communicate status.

## Main Application Navigation

The initial navigation should include:

1. Overview
2. Resources
3. Services
4. Incidents
5. Investigations
6. Experiments
7. Settings

Some sections may initially be placeholders, but their implementation should follow actual backend capabilities.

## 7.1 Overview Dashboard

The overview is the main operational landing page.

It should answer:

- Is APEX infrastructure healthy?
- Are there active incidents?
- Which components are experiencing problems?
- Are resources approaching critical levels?
- What has happened recently?

Potential content:

**Summary metrics**

- Overall infrastructure health.
- Active incidents.
- Critical incidents.
- Monitored resources.
- Healthy services.
- Degraded services.

**Resource monitoring**

- CPU utilization.
- Memory utilization.
- Disk usage.
- Network traffic.

**Service health**

- Go Control Plane.
- Python Intelligence Service.
- PostgreSQL.
- Nginx.
- Background workers.

**Recent incidents**

- Incident title.
- Severity.
- Affected service.
- Current status.
- Detection time.

**Recent activity**

- New incidents.
- Alerts received.
- Investigations completed.
- Service recovery events.

All displayed values must eventually come from actual APIs and telemetry.

## 7.2 Resources

The Resources page provides a resource-oriented view of monitored infrastructure.

It may include:

- EC2 instance information.
- Docker containers.
- CPU utilization.
- Memory consumption.
- Disk usage.
- Network activity.
- Resource health.
- Resource history.

For the first MVP, the main resource will be the infrastructure hosting APEX.

The interface should distinguish physical/virtual infrastructure resources from logical application services.

## 7.3 Services

The Services page displays application components monitored by APEX.

Examples:

- Go Control Plane.
- Python Intelligence Service.
- PostgreSQL.
- Nginx.
- Background workers.

Each service should display:

- Service name.
- Description.
- Environment.
- Current health.
- Resource utilization, where available.
- Request rate, where available.
- Error rate.
- Latency.
- Last observed time.

A service detail view may contain its resource metrics, recent logs, traces, incidents, and relevant dependencies.

## 7.4 Incidents

The Incidents page is the central operational incident list.

It should support:

- Severity filtering.
- Status filtering.
- Service filtering.
- Time filtering.
- Search.
- Sorting.

Incident rows should communicate:

- Incident title.
- Severity.
- Affected component.
- Status.
- First detected.
- Last updated.
- Investigation status.

Avoid turning the incident list into a generic collection of decorative cards. Prioritize scanning and operational efficiency.

## 7.5 Incident Details

This is one of the most important screens in APEX.

An incident detail page should answer:

- What happened?
- When did it happen?
- Which component is affected?
- What evidence supports the incident?
- What does APEX think caused it?
- What should happen next?
- Has the issue recovered?

Suggested layout:

**Incident Header**

- Title.
- Incident ID.
- Severity.
- Status.
- Affected service.
- Detection time.

**Incident Timeline**

- Alert received.
- Incident created.
- Related signals detected.
- Investigation started.
- Investigation completed.
- Remediation requested.
- Recovery verified.

**Observed Evidence**

- Relevant metrics.
- Related logs.
- Distributed traces.
- Related alerts.

**AI Investigation**

- Summary.
- Probable root cause.
- Confidence or uncertainty.
- Supporting evidence.
- Affected components.

**Recommendations**

- Recommended action.
- Reason.
- Risk level.
- Approval requirement.

**Remediation History**

- Requested action.
- Approver.
- Execution status.
- Result.
- Recovery verification.

Observed facts and AI-generated conclusions must be visually distinguishable.

## 7.6 Investigations

This page provides access to investigation history.

It may display:

- Investigation ID.
- Associated incident.
- Start and completion time.
- Investigation status.
- Probable root cause.
- Intelligence service status.
- Result summary.

It should help engineers understand what APEX has investigated and what conclusions it reached.

## 7.7 Experiments

The Experiments page is especially important for the initial self-monitoring MVP.

It allows developers to run controlled scenarios to demonstrate APEX capabilities.

Potential experiments:

- CPU stress.
- Memory pressure.
- API latency injection.
- Database query slowdown.
- Container failure.
- Increased request traffic.

Each experiment should display:

- Experiment name.
- Description.
- Target component.
- Expected behaviour.
- Execution status.
- Start and end time.
- Resulting incidents.

Only safe, predefined test scenarios should be exposed.

Never expose unrestricted shell execution through the UI.

## 7.8 Settings

The initial settings area can contain:

- Application preferences.
- Workspace configuration.
- Environment information.
- Integration status.
- API configuration.
- User profile.

Advanced enterprise tenant management can be added later.

---

# 8. Experiment and Demonstration Scenarios

The MVP should demonstrate real infrastructure behaviour rather than relying entirely on static dashboard data.

The following scenarios are recommended.

## Scenario 1: CPU Stress

1. Generate controlled CPU-intensive workload.
2. Prometheus observes increased CPU utilization.
3. An alert rule identifies sustained abnormal usage.
4. Alertmanager notifies Go.
5. Go creates an incident.
6. Evidence Retrieval collects relevant metrics and logs.
7. Python Intelligence analyzes the evidence.
8. APEX displays the probable cause and recommendation.

## Scenario 2: Memory Pressure

1. Start a controlled memory-consuming test workload.
2. Monitor memory consumption.
3. Detect abnormal growth.
4. Create or update an incident.
5. Retrieve relevant logs and metrics.
6. Generate an investigation result.
7. Display evidence and recommendations.

## Scenario 3: API Latency

1. Generate concurrent API requests.
2. Introduce controlled processing delays.
3. Observe request latency and traces.
4. Detect degradation.
5. Investigate affected endpoints and dependencies.
6. Display the probable cause and evidence.

## Scenario 4: Database Bottleneck

1. Introduce controlled slow queries or connection pressure.
2. Observe query duration and database connections.
3. Detect degradation.
4. Correlate application and database signals.
5. Retrieve relevant logs and traces.
6. Generate an investigation.

## Scenario 5: Container Failure

1. Stop a designated test container.
2. Detect container unavailability.
3. Identify affected service.
4. Create an incident.
5. Retrieve relevant container and application logs.
6. Investigate the failure.
7. Demonstrate a safe recovery procedure when supported.

All experiments should run within an isolated or controlled test environment.

---

# 9. Security and Reliability Principles

APEX is an infrastructure operations platform, so safety and reliability are fundamental.

The system should follow these principles:

**Separation of responsibilities**

- Intelligence recommends.
- Go validates and coordinates.
- Policy determines whether an action is permitted.
- Executor performs approved operations.

**Least privilege**

- Services receive only the permissions they require.
- Telemetry access should be read-only wherever possible.
- Remediation access must be tightly restricted.

**Human approval**

- Sensitive operations should require explicit approval.
- Approval should be tied to the exact incident, target, and proposed action.

**Auditability**

- Record all incident transitions.
- Record investigation results.
- Record approval decisions.
- Record remediation attempts and results.

**Idempotency**

- Repeated alert delivery must not create duplicate incidents.
- Repeated requests must not accidentally execute the same remediation multiple times.

**Resilience**

- Apply request timeouts.
- Handle downstream failures.
- Use bounded retries.
- Avoid unbounded background processing.
- Ensure graceful shutdown.
- Protect critical services from unsafe self-remediation.

**Independent recovery**
APEX must not rely exclusively on the component it is trying to repair.

If the Go Control Plane or PostgreSQL becomes unavailable, an independent monitoring and recovery path should still exist.

---

# 10. What Is Included in the MVP?

The first milestone should be a complete, working end-to-end demonstration.

## MVP objectives

1. Deploy the initial APEX application infrastructure.
2. Instrument its services.
3. Collect real resource and application telemetry.
4. Detect at least one abnormal condition.
5. Deliver alerts to the Go Control Plane.
6. Create and manage incidents.
7. Retrieve relevant telemetry evidence.
8. Send structured evidence to the Python Intelligence Service.
9. Receive an investigation result.
10. Display the incident, evidence, and intelligence findings in React.

The first successful demonstration should be:

**APEX experiences a controlled infrastructure problem, detects it, investigates it, identifies a probable cause, and displays an evidence-backed recommendation.**

Remediation can be introduced as a subsequent milestone.

## Not required for the first MVP

- Monitoring arbitrary external enterprise environments.
- Complete Kubernetes integration.
- Multi-cloud infrastructure management.
- Full autonomous remediation.
- Complex multi-agent orchestration.
- Kafka-based event streaming.
- Large-scale distributed deployment.
- Advanced service dependency graph.
- Full enterprise billing and subscription management.
- Extensive multi-tenant administration.

These are future possibilities, not initial requirements.

---

# 11. Team Responsibilities

The project has three main engineering responsibilities.

## Software Engineering / Platform Development

Responsible for:

- React frontend.
- Go Control Plane.
- Backend architecture.
- Application APIs.
- PostgreSQL integration.
- Incident lifecycle.
- Alert ingestion.
- Deduplication and correlation.
- Telemetry retrieval.
- Intelligence service integration.
- Policy and approval workflows.
- Remediation infrastructure.
- Deployment and system integration.

## ML / Intelligence Development

Responsible for:

- Python intelligence service.
- Anomaly detection.
- Statistical analysis.
- Time-series analysis.
- Prediction.
- Root cause analysis.
- AI-assisted investigation.
- Evidence interpretation.
- Recommendation generation.

## Django Development (Optional)

Django may be useful for a future Platform Management Service.

Potential responsibilities:

- Organizations.
- Tenants.
- Workspace management.
- User administration.
- Integration configuration.
- Platform administration.

Django should only be introduced when there is a genuine independent service boundary and meaningful ownership for its developers.

It is not mandatory for the initial MVP.

---

# 12. Technology Stack

## Application

- React
- TypeScript
- Tailwind CSS
- Go
- Python
- FastAPI
- PostgreSQL

## Observability

- OpenTelemetry
- Prometheus
- Alertmanager
- Loki
- Tempo
- Grafana

## Infrastructure

- Docker
- Docker Compose
- Nginx
- AWS EC2 (deployment target)

## Future technologies (only when justified)

- Redis
- Kafka
- Kubernetes
- ClickHouse
- Neo4j
- Flink

Do not introduce technologies simply to increase the number of components in the architecture.

---

# 13. Guidelines for AI Coding Agents

Any AI agent contributing to APEX must understand that it is building part of an infrastructure intelligence platform.

The application is not a generic admin dashboard.

When building frontend features:

1. Understand the purpose of the page.
2. Use realistic infrastructure and incident terminology.
3. Design around engineering workflows.
4. Use reusable components.
5. Maintain consistent severity and health indicators.
6. Keep observed telemetry separate from AI conclusions.
7. Use realistic loading, empty, error, and degraded states.
8. Use mock data only when actual APIs are unavailable.
9. Keep mock data structures compatible with expected backend contracts.
10. Do not invent functionality that the backend cannot support.
11. Avoid generic AI chatbot layouts.
12. Prioritize information hierarchy and operational usability.

When building backend features:

1. Respect existing service boundaries.
2. Use versioned APIs.
3. Validate incoming requests.
4. Use explicit error handling.
5. Implement timeouts for downstream calls.
6. Design for idempotent event processing.
7. Keep incident state transitions explicit.
8. Maintain auditability.
9. Do not allow AI output to directly execute commands.
10. Keep application data separate from observability storage.

When adding a new feature, identify:

- What problem it solves.
- Which service owns it.
- What data it needs.
- What API contract it requires.
- How failures are handled.
- How it appears in the frontend.

Do not independently redesign the overall architecture without considering the existing product specification.

---

# 14. Product Design Philosophy

APEX should make engineers feel that they are operating a serious infrastructure intelligence system.

The interface should prioritize:

**Clarity over decoration**

Engineers should immediately understand system health, incidents, and important changes.

**Evidence over unsupported AI claims**

AI findings should be traceable to metrics, logs, traces, and events.

**Actionability over passive monitoring**

The product should help users understand what to do next.

**Transparency over black-box automation**

Users should understand why an incident was created, why an action was recommended, and whether recovery was verified.

**Reliability over unnecessary complexity**

The system should handle failures in its own components gracefully.

---

# 15. Long-Term Vision

The self-monitoring MVP is the first demonstration of a broader infrastructure intelligence platform.

After validating the core workflow on its own infrastructure, APEX can expand to monitor external customer environments.

Potential future capabilities include:

- AWS infrastructure monitoring.
- Kubernetes monitoring.
- Multi-cloud infrastructure support.
- External service integrations.
- Cross-service dependency mapping.
- Distributed incident correlation.
- Historical incident learning.
- Predictive resource analysis.
- Advanced root cause analysis.
- Controlled autonomous remediation.
- Enterprise multi-tenancy.
- Organization-wide operational intelligence.

The long-term objective is to make APEX an intelligent operational layer that helps engineering teams monitor, understand, investigate, and safely resolve infrastructure problems.

---

# 16. The One-Sentence Definition

**APEX is an AI-powered infrastructure intelligence and reliability platform that observes system behaviour, detects abnormal conditions, correlates operational signals, investigates probable root causes, recommends corrective actions, and verifies recovery.**

The first MVP demonstrates these capabilities by monitoring and investigating its own deployed infrastructure.

---

**End of Project Context**
