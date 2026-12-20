# HARNESS: Deliverable D2.3 - Tools for Governance of Data and AI Services

Work in progress. First release (v0.1.0) planned for the end of December 2026.

## What this does

A person (here Anna) keeps her smart-meter readings in her Solid pod and writes policies on who may read them and why. When a participant in a data space wants her data:

1. Discovery: The participant finds Anna's dataset in the data space's catalogue which lists the purposes she accepts.
2. Request: The participant asks the pod and is sent to Anna's authorisation server where it states who it is and its purpose.
3. Decision: The authorisation server evaluates Anna's policies, the purpose and any existing constraints (e.g., temporal). Refusal or token granting occurs here.
4. Record: each step goes to the logging server and Anna reads it on her log page.

The same catalogue lists an AI service with its own rules; see [Use case](#use-case).

## Architecture

```mermaid
flowchart LR
  subgraph A["Anna's side"]
    Anna((Anna))
    Pod[(Pod)]
    UMA[Authorisation server]
    Log[Logging server & Anna's log page]
  end
  subgraph DS["Data space"]
    Cat[(Catalogue)]
    Client[Client]
  end
  City((City of Ghent))
  Anna -- policies --> UMA
  Anna -- data --> Pod
  Pod <-- tokens --> UMA
  City -- acts through --> Client
  Client -- finds --> Cat
  Client -- asks --> Pod
  Client -- claims --> UMA
  Client -- reads --> Pod
  UMA -. events .-> Log
  Anna -- reads --> Log
```

## Status

| Part                                      | State                                   | Where                                  |
| ----------------------------------------- | --------------------------------------- | -------------------------------------- |
| Legal requirements                        | checked against the demo                | [requirements](./requirements/)        |
| Synthetic meter data                      | done                                    | [demo](./demo/)                        |
| Logging component                         | runs                                    | [logging](./logging/)                  |
| Pod and authorisation server              | runs from a pinned submodule            | [stack](./stack/)                      |
| Catalogue                                 | runs                                    | [catalog](./catalog/)                  |
| Client, forecast service and start script | runs                                    | [client](./client/), [stack](./stack/) |
| Policies                                  | enforced; checked by `npm run validate` | [policies](./policies/)                |
| Setup guide                               | done                                    | [Quick start](#quick-start)            |
| Rulebook                                  | written; partly enforced                | [governance](./governance/rulebook.md) |
| Screencast                                | recorded; 7 minutes                     | [video](./demo/Screencast.mp4)         |                                        |
| Release with Zenodo DOI                   | planned for the end of December         |                                        |


## Quick start

Tested on Linux (Ubuntu, also under WSL on Windows) and on macOS (Sonoma 14.8, Intel) with Git and Node.js 24. Native Windows is not supported yet.

```bash
git clone --recurse-submodules https://github.com/odrl-force/harness-d2.3-governance-tools.git
cd harness-d2.3-governance-tools
npm install
npm start          # pod, UMA, catalogue and logging server
```

Then, in a second terminal:

```bash
npm run story      # the demo; Anna's page is at http://localhost:5100/
```

To check the policies with the ODRL validator (needs no servers; the first run downloads about
125 MB into `policies/validate/`):

```bash
npm run validate
```


## Components used

| Component                | Role                                                                                                   | Maintainer | Repository                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------- |
| Community Solid Server   | the pod                                                                                                | IDLab      | https://github.com/CommunitySolidServer/CommunitySolidServer                                       |
| UMA authorisation server | holds the policies, decides, issues tokens                                                             | IDLab      | https://github.com/SolidLabResearch/user-managed-access/blob/main/documentation/getting-started.md |
| ODRL evaluator 0.6.0     | decides in UMA when a request has no purpose or more than one; finds the deciding rule for Anna's page | IDLab      | https://w3id.org/force/evaluator                                                                   |
| ODRL validator 0.2.0     | checks that every policy is valid ODRL and finds conflicting rules (`npm run validate`)                | IDLab      | https://w3id.org/force/validator                                                                   |

UMA decides most requests with its own checker for single values. It hands a request to the
ODRL evaluator when a matching rule has a constraint and the request gives no value for it, or
more than one. In a story run that is each first request before the client sends its claims,
the City's request without a purpose (step 4) and Anna's two forecast requests with two
purposes (step 6, including #42). UMA's own checker reads only the first value of a
constraint, so each ban names one purpose per rule (see [policies](./policies/)).

Related tool, not run in the demo: [LOAMA](https://github.com/SolidLabResearch/loama/tree/feat/odrl),
a web app for writing and managing ODRL policies on UMA.

## Components created for D2.3

| Component        | Role                                                         | Folder               |
| ---------------- | ------------------------------------------------------------ | -------------------- |
| Logging          | hash-chained event log and Anna's page                       | `logging/`           |
| Catalogue        | DCAT catalogue with ODRL offers                              | `catalog/`           |
| Client           | plays the demo story and names the rule behind each decision | `client/`            |
| Forecast service | EnerCo's AI forecast, written to EnerCo's pod                | `client/`            |
| Policy check     | runs the ODRL validator on every policy                      | `policies/validate/` |
| Start script     | starts the pod, UMA, catalogue and logging with one command  | `stack/`             |


## Use case

Utility data in a smart city. Anna's monthly electricity readings sit in her pod.

- **Flow 1, data altruism (DGA).** The City of Ghent reads them to improve public services,
  until a set date. Whether the City should be presented as a recognised data altruism
  organisation is under discussion.
- **Flow 2, sharing at the user's request (Data Act Art. 5).** EnerCo, a made-up
  energy-advice company, reads them to advise her on her energy use.
- **Refusal.** Nobody may read them for marketing or advertising.
- **AI service.** EnerCo forecasts a household's electricity use from its readings and
  keeps the forecast in its own pod. Only that household may read it, for advice on its
  energy use. Nobody may use the service or a forecast for credit checking, a high-risk use
  under the AI Act. Bob's rules refuse EnerCo, so he gets no forecast.
- **A second household.** Bob keeps his readings in his own pod. His rules let anyone read
  them for scientific research, until a set date.
- **A research study.** It reads both offers, then asks for both households' readings for
  scientific research. Anna's rules refuse it and Bob's allow it: the catalogue informs and
  the authorisation server decides.

The rules every participant agrees to, and how far the demo enforces each, are in the
[rulebook](./governance/rulebook.md).

## Related work

- [DPV-ODRL Profile](https://dev.dpvcg.org/mappings/odrl/)
- [Data Privacy Vocabulary (DPV)](https://w3id.org/dpv)

## Team

| Name                    | Affiliation      | Role                               |
| ----------------------- | ---------------- | ---------------------------------- |
| Marlin Kisia            | UGent-IDLab-imec | Lead, requirements, implementation |
| Beatriz Esteves         | UGent-IDLab-imec | Supervisor-Reviewer                |
| Meem Arafat Manab       | UPM              | Catalogue                          |
| Víctor Rodríguez-Doncel | UPM              | Project coordinator, submission    |
| Harshvardhan Pandit     | ADAPT-TCD        | WP2 Coordinator-Reviewer           |
| Célestine Lecat         | UNIBO            | Legal requirements                 |
| Fabian Linde            | UPM              | Fresh-clone testing                |
| Sheyla Leyva-Sánchez    | UPM              | Client                             |


## Acknowledgements

This work is part of the HARNESS project, funded by the European Union under the Marie
Skłodowska-Curie Actions, grant agreement 101169409.
Beatriz Esteves is a postdoctoral fellow of the Research Foundation Flanders (12AGB27N).
