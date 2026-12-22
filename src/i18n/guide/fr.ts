// The manual in French: the reference. English and Arabic have the same shape.
import type { GuideText } from "../../lib/guide";

export const fr: GuideText = {
  ui: {
    title: "Mode d'emploi", intro: "Tout ce qu'il faut pour utiliser MedTwin AI, avec des images. Aucune connaissance technique ou médicale n'est nécessaire.",
    contents: "Sommaire", words: "Mots à connaître sur cette page", allWords: "Tous les mots médicaux expliqués", enlarge: "Agrandir l'image", previous: "Page précédente", next: "Page suivante", picture: "Image de l'écran : {title}", try: "Essayer l'application",
  },
  groups: { start: "Découvrir", doctor: "Pour le médecin", patient: "Pour le patient", student: "Pour l'étudiant", help: "Aide" },
  pages: {
    start: {
      title: "Commencer", lead: "Ce que fait l'application, et comment y entrer en moins d'une minute.",
      sections: {
        what: {
          title: "À quoi sert MedTwin AI ?",
          text: [
            "Un patient rentre chez lui après une opération. Il dit que tout va bien. Pourtant, son corps commence à changer, sans douleur.",
            "MedTwin AI apprend les habitudes de ce patient : son pouls, sa respiration, sa température, son oxygène et sa tension. Quand elles changent, son médecin est prévenu.",
            "On appelle cela un jumeau numérique : une copie simplifiée du patient, dans l'ordinateur, qui sait ce qui est normal pour lui.",
          ],
          note: "C'est un prototype d'étudiants. Les patients sont inventés et les mesures sont simulées.",
        },
        enter: {
          title: "La page d'accueil",
          text: ["Un court film présente l'idée. Il peut battre au rythme de votre propre cœur."],
          marks: ["Cherchez votre pouls au poignet, puis touchez ce bouton à chaque battement.", "Ou lancez le film directement.", "Pressé ? Passez le film. Le bouton « Essayer comme médecin » apparaît.", "Le menu : ce mode d'emploi, la formation, nos résultats, la connexion et la langue."],
        },
        demo: {
          title: "Essayer sans compte, en trois minutes",
          steps: ["Sur la page d'accueil, passez le film, puis appuyez sur « Essayer comme médecin ».", "Vous voyez les patients qui ont besoin de vous. Ouvrez « Patients », puis le dossier de Hédi B.", "Appuyez sur « Lancer les 48 heures ». À l'heure 12, l'alerte apparaît.", "Lisez ce qui a changé, puis ouvrez « Vue d'ensemble » pour tout savoir sur lui.", "Ouvrez « Comptes rendus » et demandez un brouillon."],
          note: "Vous ne pouvez rien casser : cet espace est à vous seul, et il est effacé après 24 heures.",
        },
        account: {
          title: "Créer son propre compte",
          text: ["Un compte garde votre travail. N'écrivez pas de vraies données de santé."],
          marks: ["Dites si vous êtes médecin ou patient.", "Votre adresse et un mot de passe d'au moins 10 caractères.", "Patient seulement : le code donné par votre médecin. Vous pouvez l'ajouter plus tard."],
        },
        menu: {
          title: "Se repérer",
          text: ["Le menu est à gauche sur un ordinateur, et en bas de l'écran sur un téléphone. Il ne change jamais de place."],
          marks: ["Les pages. Un point ou un nombre signale un message non lu.", "La langue : français, anglais ou arabe.", "Ce mode d'emploi, le son des alertes, et l'écran clair ou sombre.", "Le visage d'Epicurus rit quand tout va bien. Il devient rouge quand un patient a changé."],
          note: "Deux aides sont partout. Un mot souligné explique un mot médical. Un petit « ? » rond explique une idée.",
        },
      },
    },
    how: {
      title: "Comment ça marche", lead: "Du corps du patient à la décision du médecin, étape par étape.",
      sections: {
        path: {
          title: "Le chemin d'une alerte",
          steps: ["Un bracelet mesure le corps chaque heure. Aujourd'hui, l'application le simule.", "Le jumeau compare ces mesures à la semaine normale du patient.", "Si elles s'éloignent, le médecin voit une alerte et entend un son. Le boîtier de son bureau peut aussi sonner.", "Le patient dit comment il se sent. L'IA rassemble les faits et prépare des textes.", "Le médecin lit, vérifie et décide. Rien n'est envoyé sans lui."],
        },
        habit: {
          title: "Pourquoi comparer un patient à lui-même ?",
          text: ["Un pouls de 80 est banal pour beaucoup de gens. Pour un sportif qui est toujours à 49, c'est un grand changement.", "Le jumeau apprend donc une semaine de mesures normales avant de juger. Cette semaine contient des jours et des nuits, car le corps change entre les deux."],
        },
        alert: {
          title: "Quand l'application prévient-elle ?",
          table: { head: ["Ce qui se passe", "Ce que fait l'application"], rows: [["Une seule mesure bouge un peu", "Rien : cela arrive à tout le monde."], ["Au moins deux mesures sortent des habitudes, trois heures de suite", "Alerte."], ["Une mesure est dangereuse pour n'importe qui, et inhabituelle pour ce patient", "Alerte immédiate, sans attendre."], ["Le patient écrit un message inquiétant, par exemple « j'ai du mal à respirer »", "Le message s'affiche en haut de l'écran du médecin, et le 190 est proposé au patient."]] },
        },
        score: {
          title: "Et le score de l'hôpital ?",
          text: ["Les hôpitaux britanniques utilisent un score nommé NEWS2. Il donne des points à chaque mesure hors des limites. À partir de 5 points, ou de 3 points pour une seule mesure, il faut un avis urgent.", "Ses limites sont les mêmes pour tous les adultes. Nous le montrons à côté du jumeau : les deux se complètent."],
        },
        ai: {
          title: "Ce que l'IA fait, et ne fait pas",
          table: { head: ["Elle fait", "Elle ne fait jamais"], rows: [["Relier les faits et citer leur numéro", "Donner un diagnostic"], ["Écrire un brouillon de compte rendu ou de message", "Envoyer quelque chose seule"], ["Répondre aux questions avec des mots simples", "Changer un traitement"], ["Repérer les émotions dans les messages", "Donner une note au médecin"]] },
          note: "L'alerte ne vient pas de l'IA qui écrit : elle vient d'un modèle entraîné sur les mesures du patient et de règles claires.",
        },
        people: {
          title: "Qui voit quoi ?",
          table: { head: ["Information", "Médecin du patient", "Patient", "IA qui écrit"], rows: [["Mesures", "Oui", "Oui, les siennes", "Oui"], ["Nom et ville", "Oui", "Oui", "Non"], ["Messages", "Oui", "Oui", "Oui, sauf si le patient refuse"], ["Décisions et comptes rendus", "Oui", "Non", "Les décisions seulement"], ["Dossiers des autres médecins", "Non", "Non", "Non"]] },
        },
        proof: {
          title: "Est-ce que cela marche ?",
          text: ["La page « Comment on le sait » montre nos résultats sur des patients virtuels, les bons comme les mauvais."],
          marks: ["Chaque ligne est une situation.", "Notre jumeau, puis trois autres méthodes pour comparer.", "Refaites le test vous-même avec de nouveaux patients."],
        },
      },
    },
    today: {
      title: "Aujourd'hui", lead: "La première page du médecin : seulement ce qui demande son attention.",
      sections: {
        list: {
          title: "Les patients qui ont besoin de vous",
          marks: ["Le nombre de patients à voir. Si tout va bien, Epicurus rit et la page est vide.", "Un patient, sa situation et l'heure de l'alerte.", "Ouvrez son dossier.", "Les patients qui vous ont écrit."],
        },
        danger: {
          title: "Un message inquiétant",
          text: ["Si un patient écrit qu'il est en danger, son message passe devant tout le reste, sur toutes les pages de son dossier."],
          marks: ["Ses mots, et l'heure.", "Répondez-lui.", "Ou dites que vous vous en occupez : le message disparaît alors du haut de l'écran."],
          note: "Au même moment, l'application propose au patient d'appeler le 190. Elle ne remplace pas les secours.",
        },
        sound: { title: "Le son", text: ["Deux notes préviennent d'une nouvelle alerte tant que l'application est ouverte. Le bouton haut-parleur du menu les coupe.", "Pour être prévenu quand l'écran est fermé, utilisez le boîtier d'alerte."] },
      },
    },
    patients: {
      title: "Patients", lead: "Trouver un patient, en ajouter un, et l'inviter à suivre ses mesures.",
      sections: {
        list: { title: "La liste", text: ["Les patients en alerte sont toujours en premier."], marks: ["Cherchez par nom ou par ville.", "Touchez une ligne pour ouvrir le dossier.", "Ajoutez un patient.", "Le boîtier qui sonne sur votre bureau."] },
        add: { title: "Ajouter un patient", marks: ["Écrivez sa situation avec des mots simples. L'IA la lit, mais pas le nom ni la ville.", "Choisissez les mesures simulées. « Complication » fait apparaître une alerte : pratique pour essayer.", "Créez le dossier."] },
        invite: {
          title: "Inviter le patient",
          text: ["Dans son dossier, ouvrez l'onglet « Dossier », puis créez un code."],
          marks: ["Le patient vise cette image avec l'appareil photo de son téléphone.", "Ou il tape ces lettres en créant son compte.", "Code perdu ? Remplacez-le : l'ancien ne marche plus."],
          note: "Un code ne sert qu'une fois.",
        },
      },
    },
    file: {
      title: "Le jumeau d'un patient", lead: "L'onglet « Résumé » : voir le corps, comprendre l'alerte, écouter le patient.",
      sections: {
        body: {
          title: "Le corps en 3D",
          text: ["Le cœur bat et les poumons bougent au rythme mesuré. Les boutons « Cœur » et « Poumons » rapprochent l'image."],
          marks: ["L'état du patient, en une phrase.", "Une mesure. La zone large est son habitude, le rond est sa valeur. Rouge : inhabituel pour lui.", "Son jumeau. Faites-le tourner avec la souris ou le doigt.", "Lancez, arrêtez ou recommencez les 48 heures."],
        },
        time: {
          title: "Avancer dans le temps",
          steps: ["Appuyez sur « Lancer les 48 heures ». Deux jours passent en 17 secondes environ.", "Le temps s'arrête tout seul au moment de l'alerte.", "Lisez l'écran, puis appuyez sur « Continuer ».", "Pour revenir en arrière, déplacez le curseur en bas. La flèche ronde recommence à zéro."],
        },
        future: {
          title: "Qui prévient en premier, et ensuite ?",
          marks: ["Ce qui pourrait arriver si personne ne fait rien. C'est une estimation, pas une certitude.", "Voyez le corps à ce moment-là. L'image est alors entourée de tirets.", "Le score de l'hôpital, avec les mêmes limites pour tous. Le cadre en tirets est l'estimation.", "Le jumeau, avec les limites de ce patient. Le rouge commence à son alerte.", "Le curseur pour changer d'heure."],
        },
        silent: {
          title: "« Je vais bien »",
          text: ["Quand le patient dit aller bien alors que son corps change, cette fenêtre s'ouvre. C'est le moment que l'application veut rendre visible."],
          marks: ["Ce que le patient ressent.", "Ce que ses mesures montrent, à côté de ses valeurs habituelles."],
          note: "Fermez la fenêtre, puis appuyez sur « Préparer un message ». Relisez le texte avant de l'envoyer.",
        },
        measures: {
          title: "L'onglet « Mesures »",
          marks: ["Une mesure et sa valeur actuelle.", "La bande claire est l'habitude du patient. La ligne est la mesure, et le rouge est l'écart.", "À gauche de ce trait : la veille. À droite : le suivi."],
        },
      },
    },
    overview: {
      title: "Vue d'ensemble", lead: "Tout ce que l'on sait du patient, réuni et numéroté.",
      sections: {
        facts: { title: "Les faits", text: ["Son corps, ses mots, son moral et vos décisions sont sur une seule page."], marks: ["Chaque fait porte un numéro.", "Ce que le patient a dit ou écrit.", "Le moral : deux questions auxquelles il peut répondre."] },
        links: { title: "Ce qui est lié", text: ["Un fait seul dit peu. Deux faits ensemble peuvent tout changer."], marks: ["Un lien trouvé par des règles écrites à l'avance, avec les numéros des faits.", "L'IA lit la même liste et rédige une analyse. Elle cite les numéros : vérifiez-les."] },
        decide: { title: "Votre décision", marks: ["Des idées prêtes. Touchez-en une pour la reprendre.", "Ou écrivez la vôtre, puis enregistrez.", "Vos décisions, avec ce que l'on savait à ce moment."], note: "L'application propose. C'est toujours le médecin qui décide." },
      },
    },
    messages: {
      title: "Messages et écoute", lead: "Répondre au patient, et vérifier qu'il s'est senti entendu.",
      sections: {
        write: { title: "Répondre à une émotion", text: ["Quand un patient exprime une peur ou une tristesse, une aide apparaît au-dessus du champ de texte."], marks: ["La conversation.", "L'émotion repérée, encore sans réponse.", "Cinq façons d'y répondre. Un bouton ajoute une phrase, à modifier avec vos mots.", "Écrivez, puis envoyez."] },
        listen: { title: "« Mon écoute »", text: ["Ce bouton relit la conversation et montre comment chaque émotion a été reçue. Vous seul voyez le résultat."], marks: ["Relisez la conversation.", "À gauche, ce que le patient a exprimé. À droite, votre réponse.", "Un conseil concret pour la suite."], note: "C'est un miroir, pas une note. Un outil lit des mots, pas la sincérité." },
      },
    },
    assistant: {
      title: "Epicurus, l'assistant IA", lead: "Un assistant qui connaît le dossier et répond simplement.",
      sections: {
        ask: { title: "Poser une question", marks: ["Choisissez de quel patient vous parlez.", "Votre question, et la réponse.", "D'où vient la réponse.", "Écrivez ici, avec vos mots."] },
        sources: {
          title: "D'où vient une réponse ?",
          table: { head: ["Ce qui est écrit sous la réponse", "Ce que cela veut dire"], rows: [["Réponse de l'IA Fanar", "L'IA vient de l'écrire. Elle peut se tromper."], ["Réponse préparée à l'avance", "Un texte écrit par l'équipe, utilisé sans internet ou si l'IA ne répond pas."], ["Consigne de sécurité, sans IA", "Un danger est décrit : l'application donne le numéro d'urgence, sans attendre l'IA."]] },
        },
        patient: { title: "Du côté du patient", text: ["Le patient a aussi Epicurus. Il explique ses mesures, mais ne donne pas de diagnostic et ne change pas un traitement.", "Sous chaque réponse, un bouton envoie la question à son médecin : la personne humaine n'est jamais loin."], note: "La conversation avec Epicurus n'est pas enregistrée. Mais si le patient décrit un danger, ce message est envoyé à son médecin." },
      },
    },
    reports: {
      title: "Comptes rendus", lead: "Un résumé clair pour un autre soignant, écrit par l'IA et validé par vous.",
      sections: {
        draft: { title: "Demander un brouillon", marks: ["Demandez un brouillon. Cela prend environ 10 secondes.", "Son état : brouillon, ou relu et validé."] },
        final: { title: "Relire et valider", marks: ["Validez après avoir lu.", "Corrigez le texte.", "Imprimez, ou enregistrez en PDF depuis la fenêtre d'impression."], note: "Un compte rendu validé ne peut plus être modifié ni supprimé." },
        plan: {
          title: "Ce qu'il contient",
          text: ["Il suit un ordre connu des soignants, le SAED, pour ne rien oublier."],
          table: { head: ["Partie", "La question à laquelle elle répond"], rows: [["Situation", "Que se passe-t-il maintenant ?"], ["Antécédents", "Que faut-il savoir de son passé ?"], ["Évaluation", "Que montrent les mesures ?"], ["Demande", "Que faut-il faire ou demander ?"]] },
          note: "Les chiffres viennent du dossier, pas de l'IA. Un contrôle retire les phrases qui inventent un nombre ou touchent au traitement.",
        },
      },
    },
    box: {
      title: "Boîtier d'alerte", lead: "Un petit boîtier sur le bureau, qui sonne même si l'écran est fermé.",
      sections: {
        page: { title: "Régler le boîtier", text: ["Ouvrez « Patients », puis « Boîtier d'alerte »."], marks: ["Cochez les patients à surveiller.", "Ce que le boîtier affiche en ce moment.", "Le même bouton que sur le boîtier : il arrête la sonnerie.", "Le code du boîtier, à taper une seule fois."], note: "Sans boîtier, cette page suffit pour montrer comment il fonctionne." },
        degrees: { title: "Les trois degrés", table: { head: ["Degré", "Ce qu'il veut dire"], rows: [["1/3, à vérifier", "Le jumeau a vu un changement. Le score de l'hôpital ne demande encore rien d'urgent."], ["2/3, urgent", "Le score de l'hôpital demande une aide urgente."], ["3/3, critique", "Ce score est au plus haut, ou le patient a écrit un message inquiétant."]] } },
        ring: { title: "Quand il sonne", steps: ["La lumière rouge s'allume et le boîtier sonne. L'écran montre le nom, le degré et une mesure.", "Appuyez sur le bouton. Cela veut dire : « j'ai vu, je m'en occupe ».", "Ouvrez le dossier du patient et décidez."], note: "Le bouton arrête le son, pas l'alerte. Le boîtier sonne de nouveau si l'état s'aggrave ou si le patient écrit un nouveau message inquiétant." },
      },
    },
    patient: {
      title: "L'espace du patient", lead: "Peu de mots et de grands boutons, faits pour un téléphone.",
      sections: {
        join: { title: "Rejoindre son suivi", steps: ["Visez l'image carrée de votre médecin avec l'appareil photo du téléphone, puis ouvrez le lien.", "Créez votre compte. Le code est déjà écrit.", "Vos mesures s'affichent."], note: "Sans image, créez un compte « Patient » et tapez le code. Vous pouvez aussi l'ajouter plus tard." },
        today: { title: "Comment allez-vous ?", marks: ["L'état de votre corps, en une phrase.", "Appelez les secours, à tout moment.", "Dites comment vous vous sentez, d'un seul geste. Votre médecin le voit aussitôt."] },
        alert: { title: "Quand vos mesures changent", text: ["Vous voyez la même alerte que votre médecin, avec des mots calmes."], marks: ["Ce qui se passe.", "Touchez le « ? » pour savoir si c'est grave.", "Dites comment vous vous sentez. L'application peut ensuite vous demander ce que vous faisiez, ou ce qui vous retient de consulter."] },
        measures: { title: "Vos mesures", marks: ["Un mot souligné s'explique quand vous le touchez.", "La zone au milieu est votre habitude à vous.", "En clair : comme d'habitude, plus haut ou plus bas."] },
        write: { title: "Écrire et poser des questions", text: ["« Messages » écrit à votre médecin. Il n'est pas toujours devant son écran.", "« Epicurus » est un assistant IA. Il explique vos mesures, mais ne remplace pas votre médecin."], note: "Si vous vous sentez en danger, appelez le 190. N'attendez pas une réponse." },
        privacy: { title: "Vos données", marks: ["Ce qui est gardé, et qui le voit.", "Décochez cette case si vous ne voulez pas que l'IA lise vos messages. Votre suivi continue normalement."] },
      },
    },
    training: {
      title: "Formation", lead: "Un exercice pour une classe : repérer le problème avant le jumeau. Sans compte.",
      sections: {
        case: { title: "Faut-il donner l'alerte ?", text: ["Trois patients, l'un après l'autre. Certains vont mal, d'autres non."], marks: ["L'histoire du patient.", "Donnez l'alerte si vous pensez qu'il faut l'examiner.", "Interrogez-le d'abord : sa réponse peut tout expliquer.", "Ses cinq mesures, heure par heure."] },
        listen: { title: "Répondre à une patiente inquiète", text: ["Après les trois cas, une patiente vous écrit qu'elle a peur."], marks: ["Son message.", "Votre réponse, avec vos mots.", "Ce qu'elle a entendu, et les façons de répondre que vous avez utilisées."] },
        results: { title: "Votre bilan", marks: ["Vos bonnes décisions.", "Le détail, cas par cas.", "Trois questions à discuter en classe."], note: "Rien n'est enregistré. Imprimez le bilan pour le garder." },
      },
    },
    help: {
      title: "Questions et problèmes", lead: "Les réponses aux questions les plus probables, et ce que l'application ne sait pas faire.",
      sections: {
        problems: {
          title: "Quelque chose ne marche pas",
          table: { head: ["Problème", "Que faire"], rows: [
            ["« E-mail ou mot de passe incorrect »", "Vérifiez les majuscules. Après trop d'essais, attendez 15 minutes."],
            ["Le code du médecin est refusé", "Il a peut-être déjà servi. Demandez-en un nouveau."],
            ["Aucun son", "Regardez le bouton haut-parleur du menu, puis le volume de l'appareil. Touchez la page une fois : le navigateur bloque le son avant."],
            ["Le corps en 3D ne s'affiche pas", "L'appareil est peut-être ancien. Toutes les mesures restent lisibles."],
            ["« Connexion perdue »", "L'application réessaie toute seule. Vérifiez le Wi-Fi."],
            ["Le boîtier ne répond plus", "Vérifiez sa prise et le Wi-Fi. En attendant, utilisez sa copie à l'écran."],
            ["Mon espace d'essai a disparu", "Il est effacé après 24 heures. Rouvrez-en un depuis l'accueil, ou créez un compte."],
          ] },
        },
        limits: {
          title: "Ce que l'application ne fait pas",
          text: ["Elle ne pose pas de diagnostic, ne change pas de traitement et n'appelle pas les secours.", "Elle n'a jamais suivi de vrai patient. Il faudrait des données d'hôpital, puis une étude avec des médecins.", "Elle peut se tromper. Un long effort, par exemple, déclenche souvent une fausse alerte. C'est pourquoi elle demande au patient ce qu'il faisait."],
        },
        emergency: { title: "En cas d'urgence", text: ["En Tunisie, appelez le SAMU au 190 : douleur dans la poitrine, difficulté à respirer, malaise, ou envie de se faire du mal.", "N'attendez pas une réponse dans l'application."] },
      },
    },
  },
};
