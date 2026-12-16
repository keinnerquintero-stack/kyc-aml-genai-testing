# Prompt log 02: Epics, user stories, estimation and sprint planning

## Prompt 2.1: Epics and user stories

> Group requirements.json into 5 to 7 epics. For each epic write user stories in the form "As a <role>, I want <goal>, so that <benefit>", each linked to one or more requirement IDs and with acceptance criteria copied from the requirement. Roles allowed: bank customer, compliance analyst, support agent, QA engineer, platform engineer.

**Edited:** merged two near-identical stories about document upload; split the AML rule engine story into one story per typology so each is small enough for one sprint.

## Prompt 2.2: Story point estimation

> Estimate each story in Fibonacci story points (1, 2, 3, 5, 8, 13) for a team of 5 (1 Test Manager, 2 QA engineers, 1 SDET, 1 developer). Explain each estimate in one line using complexity, uncertainty and effort. Flag any story over 8 points to be split.

**Edited:** the AI gave "Sanctions and PEP screening" 5 points; raised to 8 because the team has no domain experience (uncertainty). Lowered "greeting and help menu" from 3 to 1.

## Prompt 2.3: Prioritisation

> Prioritise the stories with MoSCoW and WSJF (business value + time criticality + risk reduction, divided by story points, each scored 1-10). Compliance-critical stories (sanctions, tipping-off, PII) are always Must. Return a sorted table.

## Prompt 2.4: Sprint planning

> Plan 4 two-week sprints for a velocity of 30 points per sprint. Respect dependencies: synthetic data before test execution, requirements before test cases, RTM report after the first test run. Give each sprint a goal.

## Prompt 2.5: Conflict resolution (team change)

> Two team members leave after Sprint 2: one QA engineer (resignation) and the SDET (moved to another project). Velocity drops from 30 to 18 points. Propose a re-plan: what to descope, what to automate with GenAI, how to hand over knowledge, and how to keep all Must requirements in the release. Show the before and after sprint plan.

**Kept:** knowledge hand-over checklist, pairing the remaining QA engineer with the developer, using GenAI to generate the remaining Jest test skeletons from the scenario catalogue.
**Rejected:** "hire contractors immediately" (not within the Test Manager's authority; raised as a risk instead), "drop the performance tests" (kept, but reduced to a smoke-level check).
