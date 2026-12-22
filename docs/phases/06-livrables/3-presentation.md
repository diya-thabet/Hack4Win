# Présentation de 20 minutes

**Status:** Slides built with the film of the alarm box, not rehearsed · **Owner:** Team

Written in French because it is said in French; the English talk is in [3-presentation-en.md](3-presentation-en.md). The charter fixes 20 minutes. Ask whether the questions are inside or after.
Pictures are in [captures/](captures/), videos in the folder `videos/` (made by `pnpm build && pnpm record live`, too big for git).

The slides are in the folder `presentation/` (too big for git): `MedTwin-AI.pptx` with the films and the speaker notes, and `MedTwin-AI.pdf` as a backup.
Slides 1 to 21 follow the numbers below; the cover is 0; 22 to 30 are kept for the questions. In the PDF, every page number is one higher.
The speaker notes come from [speech-fr.md](speech-fr.md) and [speech-en.md](speech-en.md), word for word: change the text there, then run `node build.cjs` in that folder. This replaces changes made by hand in PowerPoint.

**Une règle pour chaque diapo : une phrase, une image. Le reste se dit.**

## Le temps, face à la grille du jury

| N° | Diapo | Durée | Fin à | Critère de la charte |
|---|---|---|---|---|
| 1 | Votre cœur | 1:00 | 1:25 | Innovation (25 %) |
| 2 | Le corps ne prévient pas toujours | 0:50 | 2:15 | Pertinence |
| 3 | Un jumeau numérique | 0:45 | 3:00 | Innovation |
| 4 | **Démonstration : « Je vais bien »** | 1:55 | 4:55 | Innovation, qualité technique (25 %) |
| 5 | Le boîtier d'alerte | 1:05 | 6:00 | Innovation, faisabilité |
| 6 | **Former les futurs soignants** | 1:35 | 7:35 | Pertinence pédagogique (20 %) |
| 7 | Les règles de la médecine | 0:55 | 8:30 | Qualité, faisabilité |
| 8 | Isolation Forest | 1:35 | 10:05 | Qualité technique |
| 9 | Fanar, l'IA qui écrit | 1:10 | 11:15 | Qualité technique |
| 10 | Le médecin augmenté | 0:55 | 12:10 | Innovation, faisabilité |
| 11 | L'empathie se travaille | 0:45 | 12:55 | Pertinence pédagogique |
| 12 | Le secret médical | 0:40 | 13:35 | Faisabilité (15 %) |
| 13 | Ergonomie et psychologie de l'écran | 0:55 | 14:30 | Qualité, pertinence |
| 14 | De quoi c'est fait, et l'adresse du site | 0:35 | 15:05 | Qualité technique |
| 15 | Docker, Kubernetes, surveillance | 1:00 | 16:05 | Qualité technique |
| 16 | Des tests, avec une méthode | 0:55 | 17:00 | Qualité technique |
| 17 | La santé du code : 9,7 sur 10 | 0:45 | 17:45 | Qualité technique |
| 18 | La documentation | 0:25 | 18:10 | Qualité, faisabilité |
| 19 | Ce que nous avons utilisé | 0:30 | 18:40 | Charte, articles 1 et 2 |
| 20 | Ce qui manque, et la suite (circuit imprimé) | 0:55 | 19:35 | Faisabilité |
| 21 | Fin | 0:15 | 19:50 | Présentation (15 %) |

**En retard ?** Couper dans cet ordre : la vidéo de la diapo 11, la diapo 14, la prévision dans la diapo 4. Ne jamais couper 4, 6 et 19.

**À trois.** {A}, {B} et {C} sont les trois personnes : les noms sont dans les diapos, pas dans ce fichier public.

| Qui | Diapos | Durée |
|---|---|---|
| A : l'histoire, la démonstration, la technique, la fin | 0 à 4, 14 à 21 | 9:50 |
| B : seulement l'embarqué, le boîtier et son circuit imprimé | 5, fin de 20 | 1:30 |
| C : la formation, la médecine, l'IA, le secret et l'écran | 6 à 13 | 8:30 |

Pendant la démonstration (4), C tient le téléphone du patient. Pendant les questions, celui qui a présenté la diapo répond en premier.
Chacun doit pouvoir expliquer les diapos des autres : la charte le demande.

---

## 1. Votre cœur

- **Montrer** : la page d'accueil, en direct. Secours : `01-film.mp4`.
- **Faire** : demander à un professeur de prendre son pouls et de toucher le bouton à chaque battement, cinq fois. Lancer le film. **Se taire pendant 28 secondes.**
- **Dire après** : « Ce corps battait à votre rythme. Son jumeau a vu ce que personne ne sentait. »
- **Honnêteté** : l'application compte les touches. Ce n'est pas une mesure médicale.

## 2. Le corps ne prévient pas toujours

- **Montrer** : une seule phrase, « Je n'ai pas mal, donc je vais bien. »
- **Dire** : « En Tunisie, une étude sur 8 007 adultes de 35 à 70 ans a trouvé de l'hypertension chez 3 sur 10. Parmi eux, 6 sur 10 ne le savaient pas. L'hypertension, c'est le sang qui pousse trop fort dans les vaisseaux. Le plus souvent, on ne sent rien. »
- **Dire** : « Entre deux consultations, personne ne regarde. »
- **Source** : [Ben Romdhane et al., 2012](https://pubmed.ncbi.nlm.nih.gov/22129519/) (30,6 % ; 38,8 % d'entre eux le savaient).
- **Honnêteté** : ce chiffre explique le besoin. Il ne prouve pas que notre outil marche.

## 3. Un jumeau numérique

- **Montrer** : `videos/photos/02-jumeau-1.png`, ou le corps en 3D.
- **Dire** : « Un pouls de 80, c'est normal ? Pour un livre, oui. Pour Hédi, qui est à 62 depuis une semaine, non. Notre jumeau ne compare pas Hédi aux autres. **Il compare Hédi à Hédi.** »
- **Pour l'ingénieur mécanicien** : « C'est l'idée de la surveillance d'un moteur : on apprend sa vibration normale, et on remarque la dérive avant la panne. »
- **Honnêteté** : c'est un modèle statistique de cinq mesures. Ce n'est pas une simulation physique du corps.

## 4. Démonstration : « Je vais bien »

- **Montrer** : en direct, l'ordinateur du médecin et le téléphone du patient. Secours : `03-je-vais-bien.mp4`. Préparation : [SCENARIO-DEMO.md](../../SCENARIO-DEMO.md).
- **Faire** :
  1. Ouvrir Hédi, 67 ans, opéré, rentré chez lui. « Lancer les 48 heures ».
  2. Heure 12 : l'alerte. « Le score utilisé à l'hôpital est encore à **zéro**. »
  3. Sur le téléphone : « Je vais bien ». L'écran du médecin se remplit. **Trois secondes de silence.**
  4. Sur le téléphone : « J'ai peur de ce qu'on va trouver ». Côté médecin : « Préparer un message », relire, envoyer.
- **Dire** : « Le patient n'a pas menti. Son corps ne l'a pas prévenu. Et maintenant, le médecin sait aussi **pourquoi** il n'aurait pas appelé. »
- **Dire** : « Dans cette simulation, le score de l'hôpital réagit à l'heure 30, soit 18 heures plus tard. » **Toujours dire « dans cette simulation ».**
- **Passer la parole** : « Mais un médecin ne regarde pas un écran toute la journée. {B} a construit la réponse. »

## 5. Le boîtier d'alerte

- **Montrer** : `boitier-esp.mp4`, la vidéo du vrai boîtier, ou le vrai boîtier. Secours : `08-boitier.mp4`.
- **Dire** : « Un médecin ne regarde pas un écran toute la journée. Il choisit les patients qui l'inquiètent. Si l'un d'eux va mal, ce boîtier sonne, avec le nom et la gravité. Un bouton : "j'ai vu". Le son s'arrête, l'alerte reste au dossier. »
- **Mot simple** : l'ESP8266 est une petite carte électronique bon marché qui sait se connecter au Wi-Fi. Toutes les deux secondes, elle demande au serveur : « quelqu'un va mal ? »
- **Avec le film (45 secondes, avec le son)** : le lancer tout de suite et parler dessus. Se taire à la 29e seconde : la lumière rouge et la sonnerie arrivent. À la 37e, le doigt sur le bouton : « Vu ».
- **Honnêteté** : objet de démonstration, pas une alarme médicale : ni batterie, ni deuxième réseau.
- **Un détail dont on peut être fier** : « Le bouton coupe le son tout de suite, même si le réseau est lent. Ensuite, le boîtier répète le message au serveur jusqu'à sa réponse. »
- **Si on demande plus** : diapo de réserve « Dans le boîtier ».
- **Passer la parole** : « Le même jumeau sert aussi à enseigner. {C}. »

## 6. Former les futurs soignants

- **Montrer** : `09-formation.mp4`, ou en direct à partir du cas 2.
- **Faire** : demander à un professeur : « Vous alertez ? »
- **Dire** : « Le même jumeau sert de patient virtuel. L'étudiant décide : alerter, attendre, ou poser une question. Cas 2 : les courbes montent. Beaucoup alertent. **Fausse alerte** : il portait des cartons. Et notre jumeau s'est trompé aussi : nous le montrons, parce qu'un étudiant doit apprendre à douter de la machine. »
- **Ce que l'étudiant apprend** : ne pas avoir mal ne veut pas dire aller bien ; interroger avant d'alerter ; comparer un patient à lui-même ; répondre à la peur avant de donner une consigne.
- **Pour un enseignant** : quatre étapes et un bilan imprimable, trois questions pour la classe, sans compte, en français, anglais et arabe. Un navigateur suffit.
- **Honnêteté** : pas encore essayé avec une vraie classe. C'est notre première étape ensuite.

## 7. Les règles de la médecine

- **Montrer** : le tableau, trois colonnes.

| Nom | En mots simples | Où, dans l'application |
|---|---|---|
| **NEWS2** | Score de l'hôpital, créé au Royaume-Uni. Chaque mesure donne 0 à 3 points : pouls, respiration, oxygène, tension, température, conscience. 5 points, ou 3 sur une seule mesure : appel urgent | À côté du jumeau, toujours |
| **SAED** | Ordre pour transmettre un patient : Situation, Antécédents, Évaluation, Demande | Les comptes rendus |
| **ECCS** | Échelle de recherche, 0 à 6 : la réponse a-t-elle tenu compte de l'émotion ? | « Mon écoute » |
| **NURSE** | Cinq façons de répondre à une émotion : nommer, comprendre, respecter, soutenir, explorer | Les boutons d'aide |
| **PHQ-2** | Deux questions sur le moral. Pas un diagnostic | La page du patient, facultatif |
| **SAMU 190** | L'urgence d'abord | Partout où un danger est écrit |

- **Dire** : « Nous n'avons pas inventé la médecine. Nous avons pris des méthodes publiées et nous les avons mises au même endroit. Notre calcul du NEWS2 est vérifié sur chaque valeur du tableau officiel. »
- **Sources** : [NEWS2, Royal College of Physicians](https://www.rcp.ac.uk/resources/national-early-warning-score-news-2/) ; utilisé par tous les services d'ambulance et 76 % des hôpitaux d'aigus en Angleterre fin 2019 ([NICE](https://www.nice.org.uk/advice/mib205/chapter/The-technology)) ; [SAED, Haute Autorité de santé](https://www.has-sante.fr/jcms/c_1776178) ; [ECCS, Bylund et Makoul](https://each.international/reachresources/empathic-communication-coding-system) ; [NURSE](https://www.vitaltalk.org/guides/responding-to-emotion-respecting) ; [PHQ-2](https://pubmed.ncbi.nlm.nih.gov/14583691/).
- **Honnêteté** : nous suivons ces méthodes. Nous ne sommes pas certifiés, et un médecin doit relire nos textes.

## 8. Isolation Forest : l'IA qui remarque

- **Montrer** : `20-isolation-forest.png`.
- **Dire, pour tous** : « Imaginez une foule. Pour isoler une personne ordinaire, il faut poser beaucoup de questions. Pour isoler quelqu'un en costume d'astronaute, une ou deux suffisent. **Ce qui est inhabituel s'isole vite.** Notre modèle pose des questions au hasard sur les cinq mesures, et compte. »
- **Avec Hédi** : une heure normale demande en moyenne **7,8** questions. L'heure de l'alerte, **4,9**.
- **Comment il est entraîné** : sur 168 heures normales du patient (7 jours). 100 arbres, chacun avec 128 heures tirées au hasard. Personne ne lui montre de maladie : il apprend le normal.
- **Pour le chercheur** : score = 2^(−h/c(n)), h : nombre moyen de coupes, c(n) : nombre attendu pour n points. Seuil : le 99ᵉ centile de la semaine normale. Alerte si trois heures de suite dépassent le seuil **et** si au moins deux mesures sont à plus de deux écarts-types. Une valeur dangereuse seule alerte tout de suite.
- **Pourquoi pas un grand réseau de neurones ?** Un patient donne 168 heures, pas des millions. Ce modèle se calcule en un instant, dans l'application, et on peut l'expliquer. Nous l'avons programmé nous-mêmes, sans bibliothèque.
- **Mesuré** sur 200 patients virtuels par ligne (`pnpm evaluate`, page « Comment on le sait ? ») :

| Situation | Notre jumeau | Règle simple | Score NEWS2 |
|---|---|---|---|
| Le patient s'aggrave | 100 % (heure 13) | 100 % (heure 12) | 86 % (heure 33) |
| L'oxygène chute d'un coup | **100 %** | 10 % | 100 % |
| Le patient va bien | 1 % | 0 % | 1 % |
| Quatre heures d'effort (fausse alerte) | **73 %** | 100 % | 1 % |

- **Honnêteté, à dire avant qu'on le demande** : « Quatre heures d'effort trompent notre jumeau. C'est pour cela que l'application demande au patient ce qu'il faisait. » Les patients sont virtuels, et nous avons écrit les patients et le détecteur.
- **Source** : Liu, Ting et Zhou, *Isolation Forest*, IEEE ICDM 2008, [doi 10.1109/ICDM.2008.17](https://doi.org/10.1109/ICDM.2008.17).

## 9. Fanar, l'IA qui écrit

- **Montrer** : `21-ia-trois-barrieres.png`, puis `04-ia-et-sources.mp4`.
- **Qui est Fanar ?** « Fanar veut dire *phare*. C'est une IA de langage créée au Qatar, par l'institut QCRI de l'université Hamad Bin Khalifa, pour bien parler l'arabe. L'arabe a 400 millions de locuteurs, mais environ 0,5 % du web. »
- **Pourquoi elle ?** Nos patients parlent arabe et français.
- **Comment on l'a branchée** :
  1. Le serveur vérifie que ce médecin a le droit de voir ce patient.
  2. Il prépare une liste de faits **numérotés**, sans le nom ni la ville.
  3. Fanar écrit, et doit citer les numéros : « le pouls monte [4] ».
  4. Notre code relit : un numéro qui n'existe pas, un chiffre inventé, un traitement, une fausse assurance sont retirés.
  5. Un deuxième appel à l'IA juge les réponses données au patient.
  6. Le médecin valide.
- **Si Fanar tombe en panne**, ou sans Internet : des réponses préparées, et l'écran le dit.
- **Sources** : [Fanar, 2025](https://arxiv.org/abs/2501.13944) ; [Fanar 2.0, 2026](https://arxiv.org/abs/2603.16397).
- **Honnêteté** : deux IA, deux métiers. Isolation Forest est entraîné par nous. Fanar est un service extérieur : nous ne l'avons pas entraîné. Les filtres sont des règles, pas une preuve.

## 10. Le médecin augmenté

- **Montrer** : le compte rendu avec « brouillon », puis « relu et validé » (`videos/photos/04-ia-et-sources-1.png`).
- **Dire** : « Nous ne construisons pas un médecin artificiel. L'association américaine des médecins parle d'intelligence **augmentée** : une aide, pas un remplaçant. L'OMS demande que l'humain garde la décision. Chez nous, ce n'est pas une promesse, c'est dans le code : **aucun compte rendu n'est final sans le médecin, aucun message ne part au nom du médecin sans son geste.** »
- **Et l'urgence ?** « Si un patient écrit "j'ai mal à la poitrine", aucune IA ne répond. Une règle simple affiche le 190 et prévient le médecin. » (`05-epicurus.mp4`, `06-danger.mp4`)
- **Sources** : [AMA](https://www.ama-assn.org/practice-management/digital-health/augmented-intelligence-medicine) ; [OMS, 2021](https://www.who.int/publications/i/item/9789240029200).

## 11. L'empathie se travaille

- **Montrer** : `07-empathie.mp4`.
- **Dire** : « Un patient écrit "j'ai peur". On répond "venez à 8 heures". Tout est exact, et il se sent seul. L'application montre l'émotion restée sans réponse, avant l'envoi. »
- **Dire** : « **C'est un miroir, pas une note.** Seul le médecin le voit, et rien n'est enregistré. »
- **Comment c'est mesuré** : l'IA répond à une seule question par réponse, « le médecin a-t-il entendu cette émotion ? ». Le code place la réponse sur l'échelle ECCS.
- **Honnêteté** : 24 phrases sur 24 bien classées, mais écrites par nous. L'application voit des mots, pas la sincérité.

## 12. Le secret médical

- **Montrer** : quatre phrases.
  - Un médecin ne voit que ses patients. Nous avons testé le contraire.
  - Le nom et la ville ne partent jamais vers l'IA.
  - Le patient peut refuser que l'IA lise ses messages.
  - Les mots de passe ne sont pas gardés : seulement une empreinte, impossible à relire.
- **Mot simple** : l'empreinte (hachage) est comme un steak haché : on ne peut pas refaire la vache.
- **Honnêteté** : pour de vrais patients, il faut un hébergement agréé, un accord avec Fanar, un journal des accès et l'autorisation de protection des données. Aujourd'hui, tous les patients sont inventés.

## 13. Ergonomie : la psychologie de l'écran

- **Montrer** : l'écran du médecin et l'écran du patient, avec cinq numéros.
- **Dire** : « Une personne inquiète lit mal et choisit mal. Nous avons donc suivi des lois connues de l'interface homme-machine, l'étude de la façon dont une personne utilise une machine. »
- **Les cinq numéros** :
  1. Isolement, Von Restorff : ce qui est différent se remarque. Le rouge veut dire une seule chose : un changement, ou une urgence.
  2. Gestalt : l'œil regroupe ce qui est proche ou semblable. Le nom, la valeur et l'habitude restent ensemble.
  3. Redondance : la couleur, le symbole et les mots disent la même chose. Un daltonien comprend aussi.
  4. Loi de Hick : plus il y a de choix, plus on hésite. Le patient a quatre réponses.
  5. Loi de Fitts : un grand bouton se touche plus vite. Important pour une personne âgée.
- **Dire** : « Et avant les chiffres, un visage. Il rit si tout est comme d'habitude, il s'inquiète si quelque chose change. »
- **Pour un spécialiste** : critères de Bastien et Scapin (guidage, charge de travail), heuristiques de Nielsen (état visible, erreurs évitées, aide). Le tableau complet est dans les diapos de réserve.
- **Sources** : [Hick, 1952](https://journals.sagepub.com/doi/10.1080/17470215208416600) ; [Fitts, 1954](https://pubmed.ncbi.nlm.nih.gov/13174710) ; [Wertheimer, 1923](https://www.yorku.ca/pclassic/Wertheimer/Forms/forms.htm) ; [Bastien et Scapin, INRIA, 1993](https://indico.in2p3.fr/event/18767/contributions/72167/attachments/53427/69580/RT156.pdf) ; [Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) ; [Von Restorff et les autres lois](https://lawsofux.com/).
- **Honnêteté** : nous avons appliqué ces règles, mais pas encore observé de vrais utilisateurs. L'accessibilité est contrôlée par un outil automatique, axe-core, qui ne voit pas tout. La norme ISO 9241-110 n'a pas été évaluée formellement.
- **Passer la parole** : « {A} va maintenant expliquer comment nous l'avons construit. »

## 14. De quoi c'est fait

- **Montrer** : quatre lignes.

| Choix | En mots simples | Pourquoi |
|---|---|---|
| **Next.js, React, TypeScript** | L'application : les écrans et le serveur, dans un seul projet. TypeScript vérifie le code pendant qu'on l'écrit | 24 heures : un seul langage, une seule mise en ligne, rien à installer pour le patient |
| **PostgreSQL** | L'armoire à dossiers | Solide, libre, connue de toutes les équipes informatiques |
| **Three.js** | Le corps en 3D dans le navigateur | On comprend sans vocabulaire médical |
| **GitHub Actions, Vercel, Neon** | Vérifier et mettre en ligne tout seul ; héberger l'application ; héberger les dossiers | Chaque changement est vérifié puis en ligne en quelques minutes |

- **Dire** : « L'application est en ligne maintenant, à l'adresse medtwin-ia.vercel.app. Vous pouvez l'ouvrir sur votre téléphone. »
- **Si on demande « pourquoi pas Python ? »** : l'algorithme fait 40 lignes. L'écrire dans le même langage évite un deuxième serveur, et il marche sans Internet.

## 15. Docker, Kubernetes, surveillance

- **Montrer** : `02-grafana-une-copie-arretee.png`, puis `08-kubernetes-copie-supprimee.png`.
- **Docker, en mots simples** : « Une boîte-repas. L'application est rangée avec tout ce qu'il lui faut. On l'ouvre sur n'importe quel ordinateur, et c'est le même plat. »
- **Kubernetes, en mots simples** : « Un chef de salle. Il garde toujours deux serveurs. Si l'un tombe, il en appelle un autre, et les clients ne s'en aperçoivent pas. »
- **Prometheus et Grafana, en mots simples** : « Le moniteur du patient, mais pour l'application. Prometheus prend les mesures, Grafana dessine les courbes. »
- **Dire** : « Nous avons éteint un serveur exprès, pendant que des visiteurs ouvraient des pages : 353 pages, **zéro échec**. Le remplaçant est arrivé en quelques secondes. »
- **Pourquoi pour un hôpital** : il peut installer l'application chez lui, et les données ne sortent pas.
- **Honnêteté** : essayé sur notre ordinateur. Le site en ligne est chez Vercel. Il n'y a qu'une base de données : si elle tombe, l'application le dit et s'arrête. Ne pas dire « ne tombe jamais ».

## 16. Des tests, avec une méthode

- **Montrer** : `13-tests-pyramide.png`. En réserve : 14 à 19.
- **ISTQB, en mots simples** : « L'organisme international qui certifie les testeurs de logiciels. Il donne un vocabulaire commun, comme le NEWS2 pour les soignants. »
- **Pourquoi un plan ?** « Tester sans plan, c'est examiner un patient au hasard. Le plan part du danger : qu'est-ce qui ferait le plus de mal ? On teste cela le plus. »
- **Dire** : « 110 tests automatiques, 24 parcours dans un vrai navigateur, 96,6 % des branches de la logique. Une branche, c'est chaque carrefour du programme : oui, ou non. Et pour savoir si nos tests servent à quelque chose, nous avons **planté 349 bugs exprès**. Ils en ont trouvé 311. »
- **Une vraie histoire** : « Ces tests ont trouvé un vrai bug : un geste rapide sur le curseur du temps était perdu. Corrigé. »
- **Source** : [ISTQB](https://www.istqb.org/what-we-do). Notre plan : [7-plan-de-test.md](../04-qualite-securite/7-plan-de-test.md).
- **Honnêteté** : nous suivons la méthode, nous ne sommes pas certifiés.

## 17. La santé du code : 9,7 sur 10

- **Montrer** : `22-codescene.png`, et votre capture de la page CodeScene.
- **CodeScene, en mots simples** : « Un bilan de santé du code, de 1 à 10. Il regarde plus de 25 signes : fonctions trop longues, trop de cas imbriqués, copier-coller. »
- **Les deux notes** :
  - *Average Code Health*, **9,70** : la moyenne de tout le code.
  - *Hotspot Code Health*, **9,71** : les fichiers modifiés le plus souvent. C'est là que les bugs coûtent cher, et d'habitude c'est la plus mauvaise note.
- **Se comparer** : dans le secteur « industrie et technologie » de CodeScene, la moyenne des points chauds est **5,15**, et les 5 % meilleurs commencent à **9,1**.
- **Pourquoi c'est important** : dans une étude de 39 logiciels d'entreprise, le code malsain avait **15 fois plus de défauts**, et les tâches y duraient en moyenne 124 % de plus.
- **Sources** : [comparaison par secteur](https://codescene.com/measure-code-health-roi) ; [article de 2024](https://codescene.com/blog/benchmarking-code-health-refactoring-roi) ; [étude « Code Red », 2022](https://arxiv.org/abs/2203.04374).
- **Honnêteté** : notre projet est petit et neuf, ces logiciels ont des années. Les auteurs de l'étude travaillent pour ou avec CodeScene. Dire « 5,15 dans un secteur », **pas** « 5,5 dans les entreprises » : ce chiffre n'a pas de source.

## 18. La documentation

- **Montrer** : le mode d'emploi, en ligne : medtwin-ia.vercel.app/fr/guide.
- **Dire** : « Un outil que personne ne comprend ne sert à personne. L'utilisateur a un mode d'emploi illustré, dans l'application, en trois langues. À côté de chaque idée difficile, un petit "?" l'explique. L'équipe a 62 documents : le besoin, le choix, comment on vérifie, et les limites. »
- **Honnêteté** : les documents de l'équipe sont en anglais simple. L'arabe doit être relu par une personne qui le parle bien.

## 19. Ce que nous avons utilisé

La charte le demande. Le dire simplement, sans attendre la question.

| Rôle | Outil |
|---|---|
| IA qui a écrit le code, les tests et les documents, sous notre direction | Claude (Anthropic), avec Claude Code |
| IA dans l'application | Fanar (QCRI, Qatar), par son API ; Isolation Forest, écrit dans le projet |
| Hébergement | Vercel, Neon (PostgreSQL), GitHub et GitHub Actions |
| Bibliothèques | Next.js, React, Three.js, Tailwind, pg, PGlite, prom-client, react-markdown, lucide |
| Qualité et exploitation | CodeScene, CodeQL, axe-core, Docker, Kubernetes, Prometheus, Grafana |
| Boîtier d'alerte | NodeMCU ESP8266, Arduino, bibliothèque LiquidCrystal I2C ; circuit imprimé : **ajouter le nom du logiciel**. Dire aussi si une IA a aidé à écrire le programme du boîtier |
| Corps en 3D | BodyParts3D, The Database Center for Life Science, licence CC BY 4.0 |

- **Dire** : « L'IA a écrit les lignes, et elle a aidé à trouver les idées. Nous l'avons dirigée, nous avons choisi, refusé et corrigé, nous avons construit le boîtier, et la responsabilité est à nous. Posez-nous une question sur n'importe quelle partie. »

## 20. Ce qui manque, et la suite

- **Aujourd'hui** : patients simulés, aucune validation médicale, aucun capteur branché.
- **Ensuite** :
  1. Un médecin relit les textes et les seuils.
  2. Une classe essaie la formation, avec un petit test avant et après.
  3. Des données d'hôpital publiques et anonymes, pour mesurer le jumeau sur de vrais cas.
  4. Une montre connectée à la place du simulateur.
  5. Le boîtier devient un produit : notre circuit imprimé est dessiné.
- **Montrer** : le circuit imprimé (PCB).
- **Mot simple** : un circuit imprimé est une plaque où les fils sont dessinés dans la matière. La carte, l'écran, la lumière, le bouton et la sonnerie s'y branchent sans fils volants.
- **Dire** : « Le boîtier de la vidéo est un prototype. Pour un futur plan commercial, nous avons déjà dessiné sa carte. »
- **Honnêteté** : c'est un dessin en 3D, pas une carte fabriquée ni certifiée.
- **Pour la faculté** : la formation s'ouvre dans un navigateur, sans compte et sans données de patients.
- **À deux voix** : {A} pour ce qui manque, {B} pour le circuit imprimé.

## 21. Fin

- **Montrer** : l'application en arabe, puis l'adresse medtwin-ia.vercel.app et son QR code.
- **Dire** : « Hédi disait : "je vais bien". Son jumeau a demandé une vérification. Et c'est un médecin qui a répondu. Merci. »

---

## Questions probables

Réponses détaillées : [2-questions.md](../07-repetition/2-questions.md). En plus :

- **« C'est l'IA qui a tout fait ? »** Elle a écrit le code, et nous le disons. Nous avons dirigé, choisi, refusé des versions et construit le boîtier. Nous pouvons expliquer chaque partie. (Ne le dire que si c'est vrai : relire ce document à trois.)
- **« Votre jumeau est meilleur que NEWS2 ? »** Non. NEWS2 est éprouvé sur de vrais patients. Le nôtre regarde autre chose : l'habitude de cette personne. Nous montrons les deux.
- **« Et si l'IA se trompe ? »** Une règle relit, une deuxième IA juge, un médecin valide. Et l'urgence ne passe jamais par l'IA.
- **« Et si le jumeau dérange pour rien ? »** Cela arrive après un long effort. L'application pose la question au patient.
- **« Les données partent au Qatar ? »** Les faits sans nom ni ville, si l'IA est utilisée. Le patient peut refuser pour ses messages. Avec de vrais patients, il faudrait un accord, ou une version ouverte de Fanar installée à l'hôpital.
- **« Pourquoi 96,6 % et pas 100 % ? »** Les derniers cas sont surtout des pannes très rares. Viser 100 % pousse à écrire des tests inutiles. Les bugs plantés disent mieux si les tests servent.

## Avant de monter sur scène

- La clé USB : toutes les vidéos, les diapos, **votre vidéo du boîtier**.
- Vérifier que les vidéos se lisent **dans PowerPoint, sur l'ordinateur de la salle**, et sans Internet.
- Répéter deux fois avec un chronomètre. Arrêter la démonstration à 5:10, même si elle n'est pas finie.
- Signer la charte. Lire l'article 6 : après la délibération, les solutions deviennent la propriété du comité.
