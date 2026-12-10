# Policies

Rules for the demo's data and services, in ODRL 2.2 with DPV 2.3 purposes. The catalogue
builds its offers from every file here.

P0 to P3 are Anna's rules for her meter readings. The authorisation server reads them to
decide each request.

P5 and P6 are Bob's: P5 for his own access, P6 to let anyone read his readings for
scientific research. The authorisation server reads them too.

P4 is EnerCo's offer for its AI forecast service. P4b bans credit checking on the service and its forecasts. P7 is EnerCo's access to its own pod. P8 lets Anna read the forecast of her household. The authorisation server reads P4b, P7 and P8.

## Check the policies

From the repository root:

```bash
npm run validate
```

This runs the [ODRL validator](https://w3id.org/force/validator) on each file here, then on all
of them together. It reports whether each policy is valid ODRL and whether a permission and a
prohibition cover the same assignee, target and action. It does not compare rules with
different constraints, so a ban on one purpose next to a permission for another is not a
conflict. The validator has its own folder, `validate/`, because it brings about 125 MB of
dependencies the demo does not need.

`shared/parties-and-assets.ttl` types every party and resource the policies name, and declares
`odrl:create`, which UMA needs for adding resources to a pod but which ODRL 2.2 does not list.
Only the validation reads it.

## Notes

- A ban on several purposes has one prohibition per purpose, each with `odrl:eq` (P3, P4b).
  UMA's own checker reads only the first value of a constraint, so one `odrl:isAnyOf` with
  several values would ban only the first. A list (`( ... )`) is read whole by that checker
  but not by the ODRL evaluator 0.6.0.
