# Le discours, mot à mot, en français

**Status:** Written, not rehearsed · **Owner:** Team

These are the words in the speaker view of the French slides. Change them here, then run `node build.cjs` in `presentation/`.
Same slides, speakers and times as [speech-en.md](speech-en.md). Lines with `>` are things to do, not to say.
The sources and the details are in [3-presentation.md](3-presentation.md).

## 0. Couverture | A | 0:25

> Au premier mot, appuyer sur « Remettre à zéro » dans la fenêtre de l'orateur. Le chronomètre suit alors les temps écrits ici.

Bonsoir. Nous sommes {B}, {C}, et moi, {A}. Notre projet s'appelle MedTwin AI.

Avant de l'expliquer, faites un essai avec nous. Posez deux doigts sur votre poignet et cherchez votre pouls. Gardez-les là pendant ce film.

> Changer de diapo. Le film démarre tout seul dans v2.html.

## 1. Votre cœur | A | 1:00

> Le film dure 40 secondes. Ne pas parler. Laisser le jury regarder.
> À la fin :

Sur notre site, vous touchez l'écran cinq fois, au rythme de votre pouls. Le corps bat alors à votre rythme. Et son jumeau remarque un changement que vous ne sentez pas. C'est tout notre projet, en une image.

**S'ils demandent**
- Est-ce une mesure médicale ? Non. L'application compte seulement les touches.

## 2. Le corps ne prévient pas toujours | A | 0:50

« Je n'ai pas mal, donc je vais bien. » Beaucoup de gens le pensent. Ce n'est pas toujours vrai.

En Tunisie, une étude a examiné environ 8 000 adultes de 35 à 70 ans. Trois sur dix avaient de l'hypertension : le sang pousse trop fort dans les vaisseaux. Et parmi eux, six sur dix ne le savaient pas, parce que le plus souvent, on ne sent rien.

Un médecin vous voit quelques minutes. Entre deux visites, personne ne regarde. C'est le problème que nous avons choisi.

**S'ils demandent**
- Ce chiffre prouve-t-il que votre outil marche ? Non. Il montre le besoin. Notre outil n'a pas été essayé sur de vrais patients.

## 3. Un jumeau numérique | A | 0:45

Voici Hédi. Son pouls est à 80. Est-ce normal ?

Pour un livre de médecine, oui : la norme va de 60 à 100. Mais depuis une semaine, le pouls de Hédi est autour de 62. Pour lui, 80 est donc un changement.

Notre jumeau numérique apprend ce qui est normal pour une personne. Il ne compare pas Hédi aux autres. Il compare Hédi à Hédi.

Les ingénieurs font pareil avec un moteur. Ils apprennent sa vibration normale, et ils remarquent un changement avant la panne.

**S'ils demandent**
- Est-ce une simulation physique du corps ? Non. C'est un modèle statistique de cinq mesures.

## 4. Démonstration : « Je vais bien » | A | 1:55

> Avec le film (44 secondes) : parler dessus. En direct : P pour arrêter le film, puis les mêmes étapes dans l'application. {C} tient le téléphone du patient.

Hédi a 67 ans. Il a été opéré, et il est rentré chez lui. À gauche, l'écran de son médecin. À droite, son téléphone. Nous accélérons les 48 heures suivantes.

À l'heure 12, le jumeau donne l'alerte. Au même moment, le score utilisé à l'hôpital est encore à zéro.

L'application demande à Hédi comment il va. Il répond : « Je vais bien. »

> Trois secondes de silence.

Hédi ne ment pas. Son corps ne l'a pas prévenu.

Ensuite, l'application demande ce qui l'empêcherait d'appeler un médecin. Il répond qu'il a peur de ce qu'on va trouver. Le médecin sait maintenant deux choses : quelque chose change, et ce patient n'appellera pas.

Le médecin prépare donc un message. L'IA propose les mots. Le médecin les lit, les change si besoin, et envoie. L'IA n'envoie jamais seule.

Dans cette simulation, le score de l'hôpital réagit à l'heure 30. Notre jumeau a réagi 18 heures plus tôt.

Mais un médecin ne peut pas regarder un écran toute la journée. {B} a construit quelque chose pour cela.

**S'ils demandent**
- Hédi existe-t-il ? Non. Le patient est inventé, et les mesures sont simulées.
- Est-ce toujours 18 heures plus tôt ? Non. C'est le résultat de cette simulation.

## 5. Le boîtier d'alerte | B | 1:05

> Le film dure 45 secondes, avec le son. Parler tout de suite.

J'ai construit ce boîtier. Il sert quand l'écran du médecin est fermé.

Le médecin choisit les patients à surveiller de près. Dans le boîtier, il y a un ESP8266 : une petite carte électronique bon marché, avec le Wi-Fi. Toutes les deux secondes, elle pose une question à notre serveur : quelqu'un va mal ?

> Seconde 29 : se taire. La lumière rouge et le son arrivent. Seconde 37 : le doigt appuie sur le bouton.

L'écran montre le nom du patient et la gravité. Plus c'est grave, plus le son est rapide.

Un seul bouton veut dire « j'ai vu ». Le son s'arrête tout de suite, même si le réseau est lent. Mais l'alerte reste dans le dossier du patient.

Le même jumeau sert aussi aux étudiants. {C} va vous le montrer.

**S'ils demandent**
- Et si le Wi-Fi s'arrête ? Après 15 secondes sans réponse, l'écran le dit. Il n'affiche jamais « OK » quand il ne sait pas.
- Pourquoi le bouton réagit-il si vite ? Il utilise une interruption : la puce laisse son travail, coupe le son, et prévient le serveur seulement après.
- Est-il prêt pour un hôpital ? Non. Il n'a ni batterie ni deuxième réseau, et il ne vérifie pas encore le certificat de sécurité du serveur.
- Plus de détails : diapo de réserve 23.

## 6. Former les futurs soignants | C | 1:35

> Le film dure 38 secondes. Parler dessus.

Merci, {B}. Notre jumeau peut aussi jouer un patient virtuel, pour former les étudiants en médecine et les futurs infirmiers.

L'étudiant voit les mesures heure par heure, et il décide : donner l'alerte, attendre, ou poser une question au patient. Ensuite, il compare son choix avec le jumeau et avec le score de l'hôpital.

> Regarder un professeur.

Voici le deuxième cas. Le pouls monte. La respiration monte. Professeur, vous donnez l'alerte ?

> Attendre la réponse.

Beaucoup de gens disent oui. Mais c'est une fausse alerte. Le patient portait des cartons. Une seule question suffisait pour le savoir.

Ici, notre jumeau s'est trompé aussi, et nous le montrons exprès à l'étudiant. Un futur médecin doit apprendre à douter de la machine.

L'étudiant retient trois choses. Ne pas avoir mal ne veut pas toujours dire aller bien. On pose une question avant de donner l'alerte. Et on répond à la peur avant de donner une consigne.

Pour l'enseignant, c'est simple : cela s'ouvre dans un navigateur, sans compte, en français, en anglais et en arabe. À la fin, il y a un bilan à imprimer et des questions pour la classe.

**S'ils demandent**
- Des étudiants l'ont-ils essayé ? Pas encore. L'essai avec une vraie classe fait partie des prochaines étapes.

## 7. Les règles de la médecine | C | 0:55

Nous n'avons inventé aucune règle médicale. Nous avons pris des méthodes déjà publiées.

La plus importante est le NEWS2, un score créé au Royaume-Uni. Chaque mesure donne des points : le pouls, la respiration, l'oxygène, et d'autres. Plus il y a de points, plus il y a de danger. Il est toujours à côté de notre jumeau, pour que le médecin compare.

SAED est un ordre pour transmettre un patient à un collègue, sans rien oublier. ECCS et NURSE aident à répondre à une émotion. PHQ-2, ce sont deux questions sur le moral.

Et le 190 est le numéro d'urgence du SAMU. En cas de danger, il passe d'abord.

**S'ils demandent**
- Votre NEWS2 est-il juste ? Nos tests le vérifient sur chaque valeur du tableau officiel.
- Êtes-vous certifiés ? Non. Nous suivons ces méthodes, et un médecin doit encore relire nos textes.

## 8. Isolation Forest : l'IA qui remarque | C | 1:35

Comment le jumeau remarque-t-il un changement ? Avec un modèle qui s'appelle Isolation Forest.

Imaginez une foule. Vous cherchez une personne avec des questions oui ou non. Pour une personne ordinaire, il faut beaucoup de questions. Pour quelqu'un en costume d'astronaute, une ou deux suffisent. Ce qui est inhabituel se trouve vite.

Notre modèle fait cela avec cinq mesures. Il pose des questions au hasard, et il les compte. Pour une heure normale de Hédi, il en faut presque huit. Pour l'heure de l'alerte, environ cinq. Moins de questions veut dire plus inhabituel.

Nous entraînons le modèle pour chaque patient, sur une semaine normale, soit 168 heures. Personne ne lui montre une maladie. Il apprend seulement ce qui est normal pour cette personne.

Pourquoi pas un grand réseau de neurones ? Parce qu'une semaine donne très peu de données. Ce modèle est petit et rapide, et on peut expliquer sa réponse. Nous l'avons programmé nous-mêmes, sans bibliothèque.

Il a aussi une limite claire. Quatre heures d'effort physique peuvent le tromper. C'est pour cela que l'application demande au patient : « Que faisiez-vous ? »

**S'ils demandent**
- Quand donne-t-il l'alerte ? Quand trois heures de suite sont inhabituelles et qu'au moins deux mesures sont loin de la normale. Une valeur dangereuse seule alerte tout de suite.
- Quels sont les réglages ? 100 arbres, 128 heures par arbre. Le seuil est le 99e centile de la semaine normale.
- Comment l'avez-vous testé ? Sur des patients virtuels. Nous avons écrit les patients et le détecteur : cela ne prouve pas l'effet sur de vraies personnes. Diapo de réserve 28.

## 9. Fanar, l'IA qui écrit | C | 1:10

Notre deuxième IA est Fanar. Elle a un autre métier : elle écrit.

Fanar veut dire « phare ». C'est une IA de langage créée au Qatar, par l'institut QCRI, pour bien parler l'arabe. Nos patients parlent arabe et français, donc c'est important.

Une IA de langage peut inventer. Nous la contrôlons donc en cinq étapes.

Un : le serveur vérifie que ce médecin a le droit de voir ce patient. Deux : il prépare une liste de faits, chacun avec un numéro, sans le nom ni la ville. Trois : Fanar écrit, et doit donner le numéro de chaque fait. Quatre : notre code relit. Il retire les chiffres inventés, les traitements, et les fausses promesses comme « tout va bien ». Cinq : le médecin valide.

Si Fanar ne répond pas, l'application utilise des réponses préparées, et l'écran le dit.

**S'ils demandent**
- Avez-vous entraîné Fanar ? Non. C'est un service extérieur, appelé par son API. Nous entraînons seulement Isolation Forest.
- Les filtres sont-ils parfaits ? Non. Ce sont des règles. C'est pour cela que le médecin relit tout.

## 10. Le médecin augmenté | C | 0:55

> Le film dure 34 secondes. Parler dessus.

Nous ne voulons pas remplacer le médecin. Nous voulons l'aider à mieux voir et à mieux décider.

Dans le film, chaque fait a un numéro. Le médecin peut vérifier d'où vient chaque phrase. Le compte rendu reste un brouillon tant qu'il ne l'a pas validé. Et aucun message ne part en son nom sans son geste.

Dans un cas, l'IA ne parle pas du tout. Si un patient écrit « j'ai mal à la poitrine », c'est une règle simple qui répond. Elle affiche le 190, et elle prévient le médecin.

L'IA propose. Le médecin décide.

**S'ils demandent**
- L'idée est-elle de vous ? Non. L'association américaine des médecins parle d'intelligence augmentée, et l'Organisation mondiale de la santé demande que l'humain garde la décision.

## 11. L'empathie se travaille | C | 0:45

> Le film dure 27 secondes. Parler dessus.

Un patient écrit : « J'ai peur. » Le médecin répond : « Venez à 8 heures. » La réponse est exacte, mais le patient se sent toujours seul.

Notre application montre au médecin l'émotion restée sans réponse, avant l'envoi. Il peut alors ajouter une phrase, par exemple : « Je comprends que vous ayez peur. »

C'est un miroir, pas une note. Seul le médecin le voit, et nous ne l'enregistrons pas.

**S'ils demandent**
- Une machine peut-elle mesurer l'empathie ? Pas vraiment. Elle voit des mots, pas la sincérité.
- Comment mesurez-vous ? L'IA répond à une question : le médecin a-t-il entendu cette émotion ? Notre code place ensuite la réponse sur l'échelle ECCS, de 0 à 6.

## 12. Le secret médical | C | 0:40

Ces mots sont privés, donc nous les protégeons.

Un médecin ne voit que ses patients. Nous l'avons testé : nous avons essayé d'ouvrir le dossier du patient d'un autre médecin, et l'application a refusé. Le nom et la ville ne partent jamais vers l'IA. Le patient peut aussi refuser que l'IA lise ses messages. Et nous ne gardons pas les mots de passe, seulement une empreinte qui ne permet pas de les retrouver.

Aujourd'hui, tous nos patients sont inventés.

**S'ils demandent**
- Que manque-t-il pour de vrais patients ? Un hébergement agréé, un accord avec Fanar, un journal de qui a ouvert chaque dossier, et l'autorisation de protection des données.

## 13. Ergonomie : la psychologie de l'écran | C | 0:55

Une personne inquiète lit moins bien et hésite plus. Nous avons donc suivi des lois connues de l'interface homme-machine.

> Montrer chaque numéro sur l'image.

Un : le rouge est rare, donc on le remarque. Il veut dire un changement ou une urgence. Deux : ce qui va ensemble est proche, comme le nom et la valeur. Trois : une couleur, un symbole et des mots, pour qu'un daltonien comprenne aussi. Quatre : moins de choix, une décision plus rapide. Le patient a donc quatre réponses. Cinq : un grand bouton se touche plus facilement, ce qui aide les personnes âgées.

Et avant les chiffres, il y a un visage. Il sourit quand tout est comme d'habitude.

{A} va maintenant expliquer comment nous l'avons construit.

**S'ils demandent**
- Comment s'appellent ces lois ? Von Restorff, Gestalt, redondance, Hick et Fitts. Diapo de réserve 27.
- De vrais utilisateurs l'ont-ils testé ? Pas encore.

## 14. De quoi c'est fait | A | 0:35

Merci, {C}. Nous avions 24 heures, donc nous avons choisi des outils simples et solides.

Les écrans et le serveur utilisent un seul langage, TypeScript, dans un seul projet. PostgreSQL garde les dossiers des patients. Three.js dessine le corps en 3D.

L'application est en ligne, à l'adresse medtwin-ia.vercel.app. Vous pouvez l'ouvrir sur votre téléphone, sans rien installer.

**S'ils demandent**
- Pourquoi pas Python ? Notre modèle est court. Dans le même langage, pas besoin d'un deuxième serveur.

## 15. Docker, Kubernetes, surveillance | A | 1:00

Que se passe-t-il si un serveur s'arrête ? Nous l'avons essayé.

Docker est comme une boîte-repas. L'application est rangée avec tout ce qu'il lui faut, donc elle marche pareil sur chaque ordinateur. Un hôpital pourrait l'installer chez lui, et garder ses données.

Kubernetes est comme un chef de salle. Il garde deux serveurs au travail. Si l'un s'arrête, il en lance un autre.

Prometheus et Grafana sont comme le moniteur à côté du lit d'un patient, mais pour notre application. L'un prend les mesures, l'autre dessine les courbes.

Nous avons éteint un serveur exprès, pendant que des visiteurs ouvraient des pages. Ils ont ouvert 353 pages, et aucune n'a échoué.

**S'ils demandent**
- Le site en ligne est-il sur Kubernetes ? Non. Il est chez Vercel. Nous avons fait cet essai sur notre ordinateur.
- Peut-il encore tomber ? Oui. Il n'y a qu'une base de données. Si elle s'arrête, l'application le dit.

## 16. Des tests, avec une méthode | A | 0:55

Nous suivons la méthode de l'ISTQB, l'organisme international qui certifie les testeurs de logiciels. L'idée est simple : on cherche d'abord ce qui ferait le plus de mal, et on le teste le plus.

Nous avons 110 tests automatiques, et 24 parcours dans un vrai navigateur.

Mais les tests eux-mêmes sont-ils bons ? Pour le savoir, nous avons mis 349 bugs dans le code, exprès. Nos tests en ont trouvé 311, soit environ neuf sur dix.

Ils ont aussi trouvé un vrai bug. Quand on bougeait très vite le curseur du temps, le geste était perdu. Nous l'avons corrigé.

**S'ils demandent**
- C'est quoi, tester les branches ? Une branche est un endroit où le programme choisit oui ou non. Nous en testons 96,6 % dans la logique de l'application.
- Êtes-vous certifiés ISTQB ? Non. Nous suivons la méthode.

## 17. La santé du code : 9,7 sur 10 | A | 0:45

CodeScene est un outil extérieur qui examine le code, comme un bilan de santé. Il cherche ce qui est trop long, trop compliqué ou copié. La note va de 1 à 10.

Notre note est 9,7. Dans le secteur auquel nous nous comparons, la moyenne est 5,15, pour les fichiers modifiés le plus souvent.

C'est important, car un code en mauvaise santé a plus de bugs. Une étude en a trouvé 15 fois plus. Pour être justes : notre projet est petit et neuf, donc une bonne note est plus facile.

**S'ils demandent**
- Quelles sont les deux notes ? 9,70 pour tout le code, et 9,71 pour les fichiers modifiés le plus souvent, les points chauds.
- Qui a fait l'étude ? Des personnes qui travaillent pour ou avec CodeScene, sur 39 logiciels d'entreprise.

## 18. La documentation | A | 0:25

Un outil est utile seulement si on le comprend. L'application a donc un mode d'emploi illustré, en trois langues. À côté des idées difficiles, un petit point d'interrogation donne une explication simple. Pour l'équipe, nous avons plus de 60 documents.

**S'ils demandent**
- L'arabe est-il correct ? Une personne qui le parle bien doit encore le relire.

## 19. Ce que nous avons utilisé | A | 0:30

Voici tous nos outils. Une IA, Claude, a écrit le code de l'application, et elle nous a aidés à trouver des idées. Nous l'avons dirigée. Nous avons choisi, refusé et corrigé. {B} a construit le boîtier. La responsabilité est à nous : posez-nous une question sur n'importe quelle partie.

> Ajouter à voix haute : le logiciel du circuit imprimé, et l'IA utilisée pour le programme du boîtier, s'il y en a une.

## 20. Ce qui manque, et la suite | A, puis B | 0:55

{A} : Notre travail n'est pas fini. Les patients sont simulés, aucun médecin ne l'a validé, et aucun capteur n'est branché. Ensuite, nous voulons qu'un médecin le relise, qu'une classe l'essaie, et des tests sur de vraies données anonymes. Puis une montre connectée remplacera le simulateur.

{B} : Le boîtier a aussi une suite. Dans le film, c'est un prototype avec des fils. Nous avons déjà dessiné son circuit imprimé. L'écran, la lumière, le bouton et le son se branchent sur une seule plaque. Elle n'est pas encore fabriquée, mais c'est le premier pas du prototype vers le produit.

**S'ils demandent**
- Quel est le plan commercial ? Il vient plus tard. Le boîtier est notre première idée de produit, et le circuit imprimé est sa première étape.

## 21. Fin | A | 0:15

Hédi disait : « Je vais bien. » Son jumeau a demandé une vérification. Et c'est un médecin qui a répondu.

Merci. Nous sommes prêts pour vos questions.
