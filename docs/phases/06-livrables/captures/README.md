# Pictures for the slides

Taken on 22/12/2026 on the team's laptop. The figures are real measures; the patients and the visitors are invented.

| Picture | What it proves |
|---|---|
| `01-grafana-tableau-complet.png` | The whole dashboard: system, patients (numbers only), AI, machines |
| `02-grafana-une-copie-arretee.png` | One copy is dead, the alert is on, the visitor's line stays blue |
| `03-grafana-copie-revenue.png` | The copy is back, 100 % of the pages opened |
| `04-prometheus-sources.png` | What Prometheus reads, every 2 to 30 seconds |
| `05-prometheus-alertes.png` | Eight alert rules, one firing during the test |
| `06-docker-conteneurs.png` | The app and its monitoring, in eight containers |
| `07-kubernetes-en-marche.png` | The app in a local Kubernetes cluster: two copies ready |
| `08-kubernetes-copie-supprimee.png` | A copy is deleted, Kubernetes makes a new one, 353 pages, 0 failures |
| `09-github-pipeline.png` | The checks that run by themselves on each push |
| `10-github-etapes.png` | The steps of these checks, in the code |
| `11-dockerfile.png` | The recipe of the image |
| `12-kubernetes-code.png` | Two copies, updates without a stop, health checks |
| `13-tests-pyramide.png` | How many tests at each level, and four results |
| `14-tests-110-reussis.png` | The 110 tests, one line each |
| `15-tests-couverture.png` | The share of the branches tested, file by file |
| `16-tests-bugs-plantes.png` | Bugs planted on purpose, and how many the tests found |
| `17-tests-navigateur.png` | The 24 journeys in a real browser |
| `18-tests-navigateur-ecrans.png` | Screens at the end of six journeys, taken by the tests |
| `19-tests-charge.png` | 50 people at once |
| `20-isolation-forest.png` | How the model finds an unusual hour. The dots are a drawing, the two averages are real |
| `21-ia-trois-barrieres.png` | The way of a text written by the AI, up to the patient |
| `22-codescene.png` | Our two CodeScene scores on 22/12/2026, next to published ones |

Pictures 06 to 08 and 14 to 19 show the exact output of the commands, set in a larger type (18 is made of screens).
Videos: see [4-video.md](../4-video.md).
