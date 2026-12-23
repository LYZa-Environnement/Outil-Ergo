/*
 * Outil Ergo : plan de suivi, document interne pour l'ergothérapeute.
 * Analyse approfondie du bilan, axes de travail justifiés, pistes d'exercices en séance,
 * planning des séances (toutes les deux semaines par défaut), exercices à la maison et objectifs GAS.
 * Les exercices sont des pistes générales à adapter à chaque enfant.
 */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique(require("./bhk.js"), require("./occupation.js"), require("./sensoriel.js"), require("./accueil.js"), require("./seances.js"), require("./clavier.js"));
  else racine.Suivi = fabrique(racine.BHK, racine.Occup, racine.Senso, racine.Accueil, racine.Seances, racine.Clavier);
})(typeof self !== "undefined" ? self : this, function (B, O, S, A, SE, C) {
  "use strict";

  function texte(v) { return typeof v === "string" ? v : v === null || v === undefined ? "" : String(v); }
  function joindre(l) { return l.length <= 1 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]; }

  /* ================= Axes de travail et exercices ================= */

  // cles : indicateurs du bilan (voir BHK.indicateurs) qui rendent l'axe prioritaire.
  // seance : [titre, déroulé, progression] ; maison : [titre, consigne, fréquence].
  const AXES = [
    {
      id: "graphisme", parents: "Pour une écriture plus facile à lire", titre: "Geste graphique et lisibilité", cles: ["qualite", "geste", "lignage", "ratures"],
      cle: "Verbaliser le trajet des lettres, travailler en grand avant de réduire, toujours terminer par une écriture en situation réelle.",
      seance: [
        ["Grands tracés sur plan vertical", "Au tableau ou sur une feuille fixée au mur : boucles, ponts, vagues et ronds, en suivant un rythme (comptine, métronome).", "Réduire la taille, passer au plan incliné puis à la table."],
        ["Familles de lettres", "Regrouper les lettres par geste de départ (rondes : a, c, d, g, o, q ; à boucle : b, e, f, h, k, l ; à pont : m, n). Tracer en disant le trajet à voix haute.", "Lettre isolée, puis liaisons, puis mots courts."],
        ["Tracés multisensoriels", "Tracer les lettres difficiles dans un bac de semoule, sur une ardoise, avec le doigt dans le dos (l'enfant devine).", "Yeux fermés, puis vitesse croissante."],
        ["Copie avec autocorrection", "Copier une phrase courte puis vérifier soi-même trois critères avec une grille : taille régulière, lettres posées sur la ligne, espaces entre les mots.", "Allonger le texte, retirer progressivement la grille."],
        ["Repères visuels sur la feuille", "Trait de couleur pour la marge, point vert de départ en début de ligne, bâtonnet ou doigt pour l'espace entre les mots.", "Retirer les repères un à un quand ils ne sont plus utiles."],
        ["Labyrinthes et tracés entre deux lignes", "Chemins de plus en plus étroits, sans toucher les bords, au crayon puis au stylo.", "Réduire la largeur, ajouter un temps limité."],
      ],
      maison: [
        ["Dessin au mur", "Dessiner ou colorier sur une grande feuille scotchée au mur ou sur une ardoise posée verticalement.", "10 minutes, 3 fois par semaine"],
        ["Lettres dans la semoule", "Tracer avec le doigt dans un plateau de semoule ou de sable les lettres travaillées en séance.", "5 minutes, 3 fois par semaine"],
        ["Écriture plaisir", "Écrire pour de vrai : liste de courses, carte postale, mot pour un proche, en soignant une seule chose à la fois.", "Une fois par semaine"],
      ],
    },
    {
      id: "vitesse", parents: "Pour écrire plus vite, avec moins d'effort", titre: "Vitesse et automatisation de l'écriture", cles: ["vitesse", "vitesseForte"],
      cle: "La vitesse vient de l'automatisation : entraîner des enchaînements fréquents, mesurer et montrer les progrès à l'enfant.",
      seance: [
        ["Mots outils automatisés", "Écrire plusieurs fois, de mémoire, les petits mots fréquents (le, les, et, est, on, un, une, dans, pour), en cherchant la fluidité.", "Passer aux groupes de mots puis aux phrases dictées."],
        ["Écriture chronométrée", "Écrire une phrase connue pendant une minute ; noter le nombre de caractères sur un graphique de progression tenu par l'enfant.", "Changer de phrase, viser la régularité avant la vitesse."],
        ["Liaisons fréquentes", "Enchaîner les liaisons les plus courantes (on, ou, an, en, er, re, es) en rythme, sans lever le crayon.", "Augmenter le tempo, intégrer dans des mots."],
        ["Prise de notes simplifiée", "Pour les plus grands : abréviations utiles (cad, qd, pr, ds, tjs), mots clés, flèches.", "Prendre en notes une courte consigne orale."],
      ],
      maison: [
        ["Petite dictée de mots outils", "Un adulte dicte 5 à 8 mots outils ; l'enfant les écrit sans se presser puis les relit.", "5 minutes, 3 fois par semaine"],
        ["Mon graphique de vitesse", "Écrire une phrase connue pendant une minute et colorier le résultat sur le graphique donné en séance.", "Une fois par semaine"],
      ],
    },
    {
      id: "clavier", parents: "Pour apprendre le clavier", titre: "Outil numérique et frappe au clavier", cles: ["vitesseForte", "clavier"],
      cle: "Le clavier compense quand l'écrit manuscrit reste trop coûteux ; il s'apprend progressivement, en séance et à la maison.",
      seance: [
        ["Position et doigté", "Installation devant l'ordinateur, position des mains sur la rangée de repère, premières touches avec un logiciel ou un site d'apprentissage ludique.", "Ajouter une rangée par étape, sans regarder le clavier."],
        ["Copie au clavier", "Recopier une phrase connue au clavier et comparer le temps avec l'écriture manuscrite.", "Textes plus longs, ponctuation, majuscules."],
        ["Outils utiles en classe", "Correcteur, dictée vocale, raccourcis (copier, coller, annuler), enregistrement des fichiers.", "Utiliser l'ordinateur pour un vrai devoir."],
      ],
      maison: [
        ["Entraînement à la frappe", "Exercices courts sur le logiciel choisi en séance, sans regarder le clavier.", "10 minutes, 4 fois par semaine"],
      ],
    },
    {
      id: "motricite", parents: "Pour des mains plus habiles", titre: "Motricité fine, manipulations et dosage de la force", cles: ["motriciteFine", "pression", "douleur"],
      cle: "Renforcer la main et dissocier les doigts par le jeu ; travailler le relâchement quand l'appui est trop fort ou douloureux.",
      seance: [
        ["Pâte à modeler", "Rouler des boudins, faire de petites boules entre le pouce et l'index, pincer, cacher et retrouver des perles dans la pâte.", "Pâte plus ferme, objets plus petits."],
        ["Pinces et tri", "Trier perles ou pompons avec une pince à linge, une pince à épiler ou une pince à sucre.", "Objets plus petits, temps limité."],
        ["Manipulations dans la main", "Faire passer des pièces une à une de la paume aux doigts pour les glisser dans une tirelire ; visser et dévisser des bouchons ; faire tourner un crayon entre les doigts.", "Plusieurs objets tenus en même temps."],
        ["Dosage de l'appui", "Dessiner « la pluie » (appui léger) puis « l'orage » (appui fort) ; écrire sur un papier fin posé sur un papier carbone pour voir la trace.", "Écrire une phrase avec un appui juste."],
        ["Jeux de précision", "Mikado, tour en bois, puces, jeux d'enfilage et de laçage.", "Augmenter la précision demandée."],
      ],
      maison: [
        ["Coup de main en cuisine", "Tartiner, éplucher une clémentine, malaxer une pâte, ouvrir des bocaux.", "Dès que l'occasion se présente"],
        ["Jardinage", "Arroser avec un vaporisateur, planter des graines une à une, cueillir des petits fruits.", "2 à 3 fois par semaine"],
        ["Pinces à linge", "Accrocher le linge ou des cartes avec des pinces à linge, avec chaque doigt opposé au pouce.", "5 minutes, 3 fois par semaine"],
        ["Mains détendues", "Avant les devoirs : secouer les mains, auto-massage, étirer les doigts.", "Avant chaque séance de devoirs"],
      ],
    },
    {
      id: "posture", parents: "Pour bien s'installer et se tenir", titre: "Posture, stabilité et installation", cles: ["posture", "postural", "fatigue"],
      cle: "Une bonne base (pieds à plat, table à hauteur des coudes) et une ceinture des épaules plus solide libèrent la main.",
      seance: [
        ["Installation", "Régler la chaise et la table, caler les pieds, incliner la feuille selon la main d'écriture ; tester un plan incliné.", "Transposer les réglages à la maison et en classe."],
        ["Renforcement des épaules", "Marche en brouette, ramper sous un tunnel, pousser un mur ou un gros ballon, tirer une corde.", "Allonger la durée, ajouter un parcours."],
        ["Gainage ludique", "Positions de l'avion (sur le ventre) et du crabe, tenir le temps d'une chanson.", "Augmenter le temps, ajouter un lancer de balle."],
        ["Travail à quatre pattes", "Puzzles ou jeux posés au sol, en appui sur les avant-bras ou à quatre pattes.", "Lever un bras ou une jambe."],
      ],
      maison: [
        ["Coin devoirs", "Pieds à plat (cale-pieds si besoin), table à hauteur des coudes, bonne lumière.", "À installer une fois, à vérifier chaque semaine"],
        ["Jeux de force", "Brouette, lutte de coussins, porter les courses légères, grimper au parc.", "10 minutes, 3 fois par semaine"],
      ],
    },
    {
      id: "praxies", parents: "Pour mieux organiser ses gestes", titre: "Planification motrice et coordination", cles: ["praxies"],
      cle: "Approche orientée vers la tâche : l'enfant choisit l'activité, se fixe un but, fait un plan, essaie et vérifie (démarche de type CO-OP).",
      seance: [
        ["But, plan, faire, vérifier", "Sur une activité choisie par l'enfant (lacets, vélo, découpage…), l'aider à trouver lui-même sa stratégie et à la vérifier.", "Transférer la stratégie à une autre activité."],
        ["Parcours moteur", "Parcours avec consignes à mémoriser (sauter, ramper, enjamber) ; l'enfant le décrit avant de le faire.", "Allonger la séquence, l'enfant crée son parcours."],
        ["Imitation de gestes", "Reproduire des postures ou une courte chorégraphie, puis la faire reproduire à l'adulte.", "Séquences plus longues, en miroir."],
        ["Constructions d'après modèle", "Briques, tangram, perles à enfiler selon un modèle.", "Modèle en photo, puis de mémoire."],
        ["Lancer et attraper", "Ballon de baudruche, puis balle de plus en plus petite ; cibles au sol.", "Distance et vitesse croissantes."],
      ],
      maison: [
        ["Activité choisie", "S'entraîner à l'activité choisie en séance (lacets, vélo…) en rappelant le plan à voix haute.", "5 minutes par jour"],
        ["Jeux de balle", "Lancer et attraper en famille, jeux de quilles ou de pétanque.", "2 à 3 fois par semaine"],
      ],
    },
    {
      id: "visuel", parents: "Pour mieux regarder et repérer", titre: "Perception visuelle et coordination œil-main", cles: ["visuel", "discrimination"],
      cle: "Entraîner l'analyse visuelle en lien avec le geste : repérer, comparer, reproduire.",
      seance: [
        ["Reproduction sur géoplan", "Reproduire une figure avec des élastiques sur un géoplan ou des points à relier.", "Figures plus complexes, modèle retiré."],
        ["Recherche visuelle", "Jeux de différences, cherche-et-trouve, barrer une lettre ou un symbole.", "Fonds plus chargés, temps limité."],
        ["Puzzles et tangram", "Puzzles adaptés à l'âge, tangram d'après modèle.", "Modèles sans les contours."],
        ["Copie de figures", "Reproduire des figures géométriques sur papier quadrillé puis blanc.", "Figures composées, mise en page."],
      ],
      maison: [
        ["Jeux de société visuels", "Jeux d'observation et de rapidité visuelle, puzzles, labyrinthes.", "2 à 3 fois par semaine"],
      ],
    },
    {
      id: "regulation", parents: "Pour se sentir bien dans son corps", titre: "Régulation sensorielle et attention", cles: ["modulation", "recherche", "evitement", "sensibilite", "enregistrement", "auditif", "tactile", "attention"],
      cle: "Construire avec l'enfant ses propres outils de régulation ; ne jamais imposer une sensation, avancer à son rythme.",
      seance: [
        ["Activités proprioceptives", "Porter, pousser, tirer, sauter sur un trampoline avant une tâche qui demande de la concentration.", "L'enfant choisit lui-même l'activité qui l'aide."],
        ["Thermomètre du corps", "Repérer avec l'enfant son niveau d'éveil (trop agité, fatigué, prêt) et ce qui l'aide à revenir à « prêt ».", "Utiliser le thermomètre en classe et à la maison."],
        ["Découverte tactile choisie", "Bacs sensoriels (riz, sable, pâte) explorés par l'enfant, avec un outil puis avec les mains, toujours à son rythme.", "Durée et textures choisies par l'enfant."],
        ["Écoute et bruit", "Jeux d'écoute (reconnaître des sons, du plus doux au plus fort), essai du casque anti-bruit.", "Préparer les moments bruyants (cantine, récréation)."],
        ["Routine sensorielle", "Construire avec l'enfant et sa famille une routine de la journée (réveil, avant l'école, après l'école, coucher).", "Ajuster selon le carnet de bord des parents."],
      ],
      maison: [
        ["Pauses de mouvement", "Entre deux exercices de devoirs : 2 minutes de sauts, porter un sac de livres, pousser le mur.", "À chaque séance de devoirs"],
        ["Coin calme", "Un endroit choisi avec l'enfant (coussin, lumière douce, casque) pour se poser après l'école.", "Chaque jour si besoin"],
        ["Carnet de bord", "Noter les moments difficiles et ce qui a aidé, à rapporter à la séance suivante.", "Tout au long des deux semaines"],
      ],
    },
    {
      id: "autonomie", parents: "Pour faire seul au quotidien", titre: "Autonomie dans les activités quotidiennes", cles: ["avq"],
      cle: "Travailler l'activité elle-même, découpée en étapes, avec des adaptations si besoin, puis la pratiquer chaque jour à la maison.",
      seance: [
        ["Chaînage arrière", "L'adulte fait les premières étapes, l'enfant fait la dernière (par exemple serrer la boucle des lacets), puis une étape de plus à chaque fois.", "L'enfant réalise toute l'activité seul."],
        ["Boutons et fermetures", "Tableau d'activités : gros boutons, puis petits, fermeture éclair, pressions.", "Sur ses propres vêtements, avec un temps limité."],
        ["Couper ses aliments", "Couper de la pâte à modeler, puis une banane, puis des aliments plus fermes, en tenant la fourchette pour stabiliser.", "Au repas, avec ses propres couverts."],
        ["Séquence visuelle", "Pictogrammes de l'habillage ou de la toilette, dans l'ordre, que l'enfant suit seul.", "Retirer les images une à une."],
      ],
      maison: [
        ["Le défi du jour", "Laisser l'enfant faire seul l'étape travaillée en séance (même si c'est plus long), le féliciter.", "Chaque jour"],
        ["Préparer les vêtements la veille", "Poser les vêtements dans l'ordre d'habillage.", "Chaque soir"],
      ],
    },
  ];

  /* ================= Planning ================= */

  const FREQUENCES = [[7, "Chaque semaine"], [14, "Toutes les deux semaines"], [21, "Toutes les trois semaines"], [28, "Toutes les quatre semaines"]];
  const DUREES = ["30", "45", "60"];
  const MOIS_REEVAL = { "3 mois": 3, "6 mois": 6, "un an": 12 };

  function suiviVide() { return { debut: "", frequence: "14", nombre: "", duree: "45", exclus: [], notes: "" }; }

  function normaliserSuivi(src) {
    const s = suiviVide();
    if (!src || typeof src !== "object") return s;
    if (/^\d{4}-\d{2}-\d{2}$/.test(texte(src.debut))) s.debut = src.debut;
    if (FREQUENCES.some((f) => String(f[0]) === String(src.frequence))) s.frequence = String(src.frequence);
    const n = B.nombre(src.nombre);
    if (n !== null && n >= 1 && n <= 60) s.nombre = String(Math.round(n));
    if (DUREES.indexOf(String(src.duree)) >= 0) s.duree = String(src.duree);
    if (Array.isArray(src.exclus)) s.exclus = src.exclus.map(texte).filter((id) => AXES.some((a) => a.id === id));
    s.notes = texte(src.notes);
    return s;
  }

  function ajouterJours(iso, j) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return "";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + j));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  }

  // Axes proposés d'après le bilan, du plus justifié au moins justifié.
  function axesProposes(d, reg) {
    const ind = B.indicateurs(d, reg);
    return AXES.map((a, rang) => {
      const cles = a.cles.filter((k) => ind.raisons[k]);
      return { id: a.id, titre: a.titre, raisons: cles.map((k) => ind.raisons[k]), poids: cles.length, rang: rang };
    }).sort((x, y) => (y.poids > 0) - (x.poids > 0) || x.rang - y.rang);
  }

  function parametres(d) {
    const s = normaliserSuivi(d.suivi);
    const freq = +s.frequence;
    const debut = s.debut || ajouterJours(d.passation || B.aujourdhui(), freq);
    const mois = MOIS_REEVAL[texte(d.reevaluation).trim()] || 6;
    const nombre = s.nombre ? +s.nombre : Math.max(3, Math.round((mois * 30.4) / freq));
    return { s: s, frequence: freq, debut: debut, nombre: nombre, duree: +s.duree, mois: mois };
  }

  function planning(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const p = parametres(d);
    const proposes = axesProposes(d, reg);
    let axes = proposes.filter((a) => a.poids > 0 && p.s.exclus.indexOf(a.id) < 0);
    if (!axes.length) axes = proposes.filter((a) => p.s.exclus.indexOf(a.id) < 0).slice(0, 2);
    const defs = axes.map((a) => AXES.find((x) => x.id === a.id));
    const ind = B.indicateurs(d, reg);
    const objectifs = lignes(d.objectifsLibre).concat(ind.objectifs);
    const prio = d.othope.fait === "oui" ? O.prioritesOthope(d.othope) : [];
    const seances = [];
    const milieu = p.nombre >= 6 ? Math.round(p.nombre / 2) : -1;
    let k = 0;
    for (let i = 1; i <= p.nombre; i++) {
      const date = ajouterJours(p.debut, (i - 1) * p.frequence);
      if (i === 1) {
        seances.push({ num: i, date: date, phase: "Lancement", titre: "Objectifs partagés et ligne de base",
          contenu: ["Restituer le bilan à l'enfant avec des mots simples ; " + (prio.length ? "reprendre ses priorités dans l'ordre (" + prio.map((x) => x.rang + ". " + x.activite.charAt(0).toLowerCase() + x.activite.slice(1)).join(" ; ") + ") et commencer par la première (échelles GAS ci-dessous)." : "choisir ensemble 2 ou 3 objectifs (échelles GAS ci-dessous)."),
            "Ligne de base : échantillon d'écriture daté, phrase connue écrite en une minute, observation de l'activité choisie.",
            "Présenter le programme maison et le carnet de bord."],
          maison: defs.length ? [defs[0].maison[0]] : [] });
        continue;
      }
      if (i === p.nombre && p.nombre > 1) {
        seances.push({ num: i, date: date, phase: "Réévaluation", titre: "Réévaluation et bilan avec la famille",
          contenu: ["Refaire les mesures du bilan (BHK, MCRO et autres épreuves concernées) et coter les échelles GAS.",
            "Comparer avec le bilan initial (charger le dossier précédent dans l'outil) ; décider de la suite avec la famille et l'école."],
          maison: [] });
        continue;
      }
      if (i === milieu) {
        seances.push({ num: i, date: date, phase: "Point d'étape", titre: "Point d'étape",
          contenu: ["Coter les échelles GAS, regarder le graphique de vitesse et les productions avec l'enfant.",
            "Ajuster les objectifs et le programme maison ; faire le lien avec l'enseignant (aménagements en place, effets observés)."],
          maison: defs.length ? [defs[(k) % defs.length].maison[k % defs[(k) % defs.length].maison.length]] : [] });
        continue;
      }
      const avance = (i - 1) / Math.max(1, p.nombre - 1);
      const phase = avance < 0.4 ? "Apprentissage" : avance < 0.75 ? "Entraînement" : "Transfert";
      const principal = defs.length ? defs[k % defs.length] : null;
      const second = defs.length > 1 ? defs[(k + 1) % defs.length] : null;
      const tour = Math.floor(k / Math.max(1, defs.length));
      const ex = (axe, decal) => axe.seance[(tour + decal) % axe.seance.length];
      const contenu = [];
      if (principal) {
        const e1 = ex(principal, 0);
        contenu.push(principal.titre + " : " + e1[0].toLowerCase() + ". " + e1[1] + (phase !== "Apprentissage" ? " Progression : " + e1[2].charAt(0).toLowerCase() + e1[2].slice(1) : ""));
      }
      if (second) {
        const e2 = ex(second, 1);
        contenu.push(second.titre + " : " + e2[0].toLowerCase() + ". " + e2[1]);
      }
      if (phase === "Transfert") contenu.push("Mise en situation réelle : un écrit ou une activité de la vie quotidienne apportés par l'enfant (cahier, devoir, vêtement, repas…).");
      if (objectifs.length) contenu.push("Fil rouge : " + objectifs[k % objectifs.length].replace(/\.$/, "") + ".");
      seances.push({ num: i, date: date, phase: phase, titre: principal ? principal.titre : "Séance", contenu: contenu,
        maison: principal ? [principal.maison[tour % principal.maison.length]] : [] });
      k++;
    }
    return { parametres: p, axes: axes, proposes: proposes, seances: seances, objectifs: objectifs };
  }

  function lignes(t) { return texte(t).split("\n").map((x) => x.trim().replace(/^[-–•]\s*/, "")).filter(Boolean).map((x) => x.charAt(0).toUpperCase() + x.slice(1)); }

  /* ================= Analyse approfondie ================= */

  function analyse(d, reg, a) {
    const l = [];
    const r = B.calculerBHK(d, reg);
    const ind = B.indicateurs(d, reg);
    const tests = B.calculerTests(d, reg);

    // Résultats chiffrés, du plus faible au plus élevé
    const mesures = [];
    if (r.complet && r.perfQ !== null) mesures.push([r.nomTest + ", qualité", r.perfQ, "DS " + B.formaterDS(r.dsQ)]);
    if (r.dsV !== null) mesures.push([r.nomTest + ", vitesse", r.dsV, "DS " + B.formaterDS(r.dsV) + ", " + B.formaterNombre(r.cpm, 1) + " caractères par minute"]);
    tests.filter((t) => t.fait).forEach((t) => t.lignes.filter((x) => x.ds !== null).forEach((x) => mesures.push([t.court + ", " + x.epreuve, x.ds, "DS " + B.formaterDS(x.ds)])));
    if (mesures.length) {
      l.push("Résultats chiffrés, du plus fragile au plus solide :");
      mesures.sort((x, y) => x[1] - y[1]).forEach((m) => l.push("– " + m[0] + " : " + m[2] + " (" + B.APPRECIATIONS[B.niveau(m[1], reg)].toLowerCase() + ")"));
      l.push("");
    }

    // BHK en détail
    if (r.complet) {
      const def = r.liste.map((c, i) => ({ c: c, s: r.scores[i], k: r.criteres[i] })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s);
      l.push("Détail du " + r.nomTest + " :");
      r.domaines.forEach((dm) => l.push("– " + dm.nom.charAt(0).toUpperCase() + dm.nom.slice(1) + " : " + dm.total + "/" + dm.max + " points de dégradation"));
      if (def.length) l.push("– Critères en cause : " + joindre(def.map((x) => x.c.nom.toLowerCase() + " " + x.s + "/5" + (x.k.ds !== null ? " (DS " + B.formaterDS(x.k.ds) + ")" : ""))));
      l.push("");
    }

    // Frappe au clavier (EViC)
    if (d.clavier.fait === "oui") {
      const res = C.resultats(d.clavier).faites;
      if (res.length) {
        l.push("Frappe au clavier (EViC) :");
        res.forEach((x) => l.push("– " + x.nom + " : " + C.fmt(x.mpm) + (x.mpm < 2 ? " mot" : " mots") + " par minute" + (x.ratio !== null ? " (" + Math.round(x.ratio * 100) + " % de la vitesse à la main)" : "") +
          (x.corrections !== null ? ", " + x.corrections + " correction" + (x.corrections > 1 ? "s" : "") : "") + (x.outil ? ", chronométré dans l'outil" : "")));
        l.push("");
      }
    }

    // Bilan sensoriel en détail
    const s = d.senso;
    if (s.otipis.fait === "oui") {
      const syn = S.syntheseOtipis(s.otipis);
      const doms = syn.domaines.filter((x) => x.marquees.length || x.legeres.length);
      if (doms.length) {
        l.push("Observations OTIPIS par domaine :");
        doms.forEach((x) => l.push("– " + S.DOMAINES_OC.find((y) => y.id === x.id).nom + " : " + x.marquees.length + " item(s) en difficulté marquée, " + x.legeres.length + " en légère difficulté (" + joindre(x.marquees.concat(x.legeres).slice(0, 6).map((it) => it.nom.toLowerCase())) + ")"));
        l.push("");
      }
    }
    if (s.eso.fait === "oui") {
      const items = S.itemsEso(s.eso, reg.esoLibelles).filter((x) => x.n > 0);
      if (items.length) {
        l.push("ESO, réponses détaillées (0 = jamais, 10 = toujours) :");
        items.forEach((x) => {
          const f = (it) => "n° " + it.num + (it.libelle ? " « " + it.libelle.replace(/\s*\(ex[^)]*\)/i, "") + " »" : "") + " : " + it.v;
          l.push("– " + x.nom + " (moyenne " + B.formaterNombre(x.moyenne, 1) + ")");
          if (x.forts.length) l.push("– Réponses fortes (8 à 10) : " + x.forts.map(f).join(" ; "));
          if (x.faibles.length) l.push("– Réponses faibles (0 à 2) : " + x.faibles.map(f).join(" ; "));
        });
        l.push("Lire chaque réponse selon le sens de la question (certaines décrivent une capacité, d'autres une difficulté).");
        l.push("");
      }
    }

    // Occupations
    const occ = O.constats(d, a, B.ageMois(d));
    if (occ.occupations.length) {
      l.push("Occupations :");
      occ.occupations.forEach((x) => l.push("– " + x.charAt(0).toUpperCase() + x.slice(1)));
      l.push("");
    }

    // Hypothèses de travail
    if (ind.facteurs.length) {
      l.push("Hypothèses de travail (à vérifier en séance) :");
      ind.facteurs.forEach((f) => l.push("– " + f.charAt(0).toUpperCase() + f.slice(1) + " : quel retentissement sur les occupations ciblées ? Quelles stratégies l'enfant utilise-t-il déjà ?"));
      l.push("");
    }
    const appui = [];
    if (texte(d.conclusionForces).trim()) appui.push(texte(d.conclusionForces).trim().replace(/\.$/, ""));
    if (d.reperage === "bon") appui.push("bonne prise d'informations visuelles en copie");
    if (appui.length) l.push("Points d'appui pour l'intervention : " + appui.join(" ; ") + ".");
    return l.join("\n").trim();
  }

  /* ================= Document Word ================= */

  function modeleSuivi(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const a = B.accords(d);
    const plan = planning(d, reg);
    const p = plan.parametres;
    const c = (t, o) => B.cellule(t, o);
    const nomComplet = [texte(d.prenom).trim(), texte(d.nom).trim().toUpperCase()].filter(Boolean).join(" ");
    const r = B.calculerBHK(d, reg);
    const blocs = [
      { type: "titre", texte: "Plan de suivi en ergothérapie" },
      { type: "p", runs: [{ t: "Document de travail réservé à l'ergothérapeute, à ne pas transmettre en l'état.", i: true }] },
      { type: "tableau", largeurs: [0.34, 0.66], lignes: [
        ["Enfant", nomComplet + (r.age ? ", " + B.formaterAge(r.age) : "") + (B.TOUTES_CLASSES.indexOf(d.groupe) >= 0 ? ", " + d.groupe : "")],
        ["Bilan du", B.dateCourte(d.passation)],
        ["Séances", p.nombre + " séances de " + p.duree + " minutes, " + FREQUENCES.find((f) => f[0] === p.frequence)[1].toLowerCase() + ", à partir du " + B.dateCourte(p.debut)],
      ].concat(lignePco(d)).map((x) => ({ cellules: [c(x[0], { gras: true }), c(x[1])] })) },
    ];
    const pco = d.pco.actif === "oui" ? A.etatPco(d, B.aujourdhui()) : null;
    if (pco && pco.alerte) blocs.push({ type: "p", runs: [{ t: pco.alerte, b: true }] });
    const h = (niveau, t) => blocs.push({ type: "h", niveau: niveau, texte: t });
    const txt = (t) => blocs.push.apply(blocs, B.texteVersBlocs(t));

    h(2, "Analyse approfondie du bilan");
    const an = analyse(d, reg, a);
    txt(an || "[Saisir les résultats du bilan pour obtenir l'analyse.]");
    const g = B.donneesGraphiques(d, reg);
    ["profil-ds", "bhk-criteres"].forEach((id) => { if (g[id]) blocs.push({ type: "graphique", id: id, donnees: g[id], alt: B.TITRES_GRAPHIQUES[id], largeurCm: B.LARGEURS_GRAPHIQUES[id] }); });
    if (d.senso.eso.fait === "oui" && S.aDesDonnees(d.senso, "eso-items")) blocs.push({ type: "graphique", id: "eso-items", alt: B.TITRES_GRAPHIQUES["eso-items"], largeurCm: B.LARGEURS_GRAPHIQUES["eso-items"] });

    if (d.adaptation.actif === "oui") {
      h(2, "Accueil adapté");
      if (A.libelleRaison(d)) txt("Raison (information interne) : " + A.libelleRaison(d) + ".");
      const paires = A.ceQuiAide(d);
      if (paires.length) blocs.push({ type: "tableau", largeurs: [0.3, 0.7], petit: true, lignes: paires.map((x) => ({ cellules: [c(x[0], { gras: true }), c(x[1])] })) });
      else txt("[Reporter les réponses du questionnaire des parents dans l'onglet Accueil adapté.]");
      const etapes = etapesPlanning(d);
      if (etapes.length) txt("Déroulé habituel de la séance : " + etapes.map((e) => e.texte.toLowerCase()).join(", ") + ".");
    }
    const adaptees = passationsAdaptees(d);
    if (adaptees.length) {
      h(3, "Passations adaptées");
      txt(adaptees.map((x) => "– " + x[0] + " : " + x[1].join(", ") + ".").join("\n") + "\nLes résultats de ces épreuves sont à lire avec prudence au regard des normes.");
    }

    h(2, "Axes de travail");
    const actifs = plan.axes.map((x) => x.id);
    plan.proposes.filter((x) => actifs.indexOf(x.id) >= 0).forEach((x, i) => {
      const def = AXES.find((y) => y.id === x.id);
      h(3, (i + 1) + ". " + def.titre);
      if (x.raisons.length) txt("Justification : " + joindre(x.raisons) + ".");
      txt("Principe : " + def.cle);
      blocs.push({ type: "tableau", largeurs: [0.27, 0.48, 0.25], petit: true, lignes: [
        { entete: true, cellules: ["Exercice en séance", "Déroulé", "Progression"].map((t) => c(t, { gras: true, fond: "entete" })) },
      ].concat(def.seance.map((e) => ({ cellules: [c(e[0], { gras: true }), c(e[1]), c(e[2])] }))) });
    });

    const tdc = d.tdc.fait === "oui" ? B.reperesTdc(d, reg) : null;
    if (actifs.indexOf("praxies") >= 0 || (tdc && tdc.criteres[0].etat === "oui")) {
      h(3, "Ajout : recommandation internationale sur le TDC");
      txt("Les recommandations internationales (" + B.SOURCE_TDC.court + ") conseillent, pour les difficultés de coordination, des approches centrées sur l'activité et la participation (par exemple CO-OP ou l'entraînement neuromoteur à la tâche) : objectifs choisis avec l'enfant et sa famille, entraînement des activités elles-mêmes, pratique régulière sur plusieurs mois, avec les parents et l'école. Les approches qui travaillent seulement les fonctions sous-jacentes, hors activité, ne sont pas recommandées pour améliorer la motricité." +
        (tdc ? "\nRepères du bilan : " + tdc.criteres.map((x) => "critère " + x.id + " " + B.ETATS_TDC[x.etat]).join(", ") + ". " + tdc.conclusion : "") +
        "\nSource : " + B.SOURCE_TDC.texte + " " + B.SOURCE_TDC.lien);
    }
    if (d.clavier.fait === "oui" || actifs.indexOf("clavier") >= 0) {
      h(3, "Repères de l'EViC pour l'apprentissage du clavier");
      txt(C.REPERES + "\nSources : " + C.SOURCE_REPERES.texte + " " + C.SOURCE_REPERES.lien + "\n" + C.SOURCE.texte + " " + C.SOURCE.lien);
    }
    if (A.raisonTsa(d)) {
      h(3, "Ajout : recommandations de la HAS sur l'autisme");
      txt("Ajout, à titre indicatif. Les recommandations de la HAS pour les enfants et adolescents autistes (" + A.SOURCE_HAS_TSA.court + ") retiennent notamment de :\n" +
        A.REPERES_HAS_TSA.map((x) => "– " + x + " ;").join("\n").replace(/ ;$/, ".") + "\n" + A.NOTE_INTEGRATION_SENSORIELLE +
        "\nSources : " + A.SOURCE_HAS_TSA.texte + " " + A.SOURCE_HAS_TSA.lien + "\n" + A.SOURCE_NCAEP.texte + " " + A.SOURCE_NCAEP.lien);
    }

    const prioEnfant = d.othope.fait === "oui" ? O.prioritesOthope(d.othope) : [];
    if (prioEnfant.length) {
      h(2, "Priorités choisies par l'enfant (OT'Hope)");
      txt(prioEnfant.map((x) => "– Priorité " + x.rang + " : " + x.activite.charAt(0).toLowerCase() + x.activite.slice(1) + (x.but ? " (" + O.butOthope(x.but) + ")" : "") + ".").join("\n"));
    }

    h(2, "Objectifs et échelles d'atteinte (GAS)");
    txt("Pour chaque objectif, décrire avec l'enfant et sa famille ce que serait chaque niveau, puis coter à mi-parcours et à la réévaluation. Le niveau 0 correspond au résultat attendu.");
    // Cinq objectifs au plus, et toujours toutes les priorités de l'enfant (OT'Hope).
    const obj = plan.objectifs.filter((o, i) => i < 5 || /\(priorité \d/.test(o));
    (obj.length ? obj : ["[Objectif à définir avec l'enfant]"]).forEach((o, i) => {
      blocs.push({ type: "p", runs: [{ t: "Objectif " + (i + 1) + " : ", b: true }, { t: o.replace(/\.$/, "") + "." }] });
      blocs.push({ type: "tableau", largeurs: [0.16, 0.48, 0.18, 0.18], petit: true, lignes: [
        { entete: true, cellules: ["Niveau", "Description", "Mi-parcours", "Réévaluation"].map((t) => c(t, { gras: true, fond: "entete" })) },
        ["−2", "Niveau actuel : "], ["−1", "Progrès partiel : "], ["0", "Résultat attendu : "], ["+1", "Un peu mieux qu'attendu : "], ["+2", "Beaucoup mieux qu'attendu : "],
      ].map((x, k) => (k === 0 ? x : { cellules: [c(x[0], { gras: true, align: "center", fond: x[0] === "0" ? "niveau-moyenne" : null }), c([{ t: x[1], i: true }]), c(""), c("")] })) });
    });

    h(2, "Planning des séances");
    txt("Chaque séance (" + p.duree + " minutes) : accueil et retour sur les deux semaines (5 min) ; mise en route sensori-motrice (10 min) ; travail principal (" + Math.max(10, p.duree - 25) + " min) ; activité choisie par l'enfant (5 min) ; consignes pour la maison (5 min)." +
      (d.adaptation.actif === "oui" ? " Afficher le planning en images, garder les mêmes étapes d'une séance à l'autre, annoncer les changements à l'avance et laisser la carte « pause » à portée de main." : ""));
    blocs.push({ type: "tableau", largeurs: [0.07, 0.13, 0.15, 0.43, 0.22], petit: true, lignes: [
      { entete: true, cellules: ["N°", "Date", "Phase", "Contenu", "À la maison"].map((t) => c(t, { gras: true, fond: "entete" })) },
    ].concat(plan.seances.map((s) => ({ cellules: [
      c(String(s.num), { align: "center", gras: true }), c(B.dateCourte(s.date)),
      c(s.phase, { fond: s.phase === "Réévaluation" || s.phase === "Point d'étape" ? "niveau-superieur" : null }),
      c(s.contenu.map((x, j) => ({ t: (j ? "\n" : "") + "• " + x }))),
      c(s.maison.length ? s.maison.map((m) => m[0]).join(", ") : "–"),
    ] }))) });

    h(2, "Exercices à faire à la maison");
    txt("À donner aux parents au fil des séances, deux ou trois à la fois au plus. Les faire sous forme de jeu, courts et réguliers, et les arrêter s'ils deviennent une source de conflit.");
    plan.axes.forEach((x) => {
      const def = AXES.find((y) => y.id === x.id);
      h(3, def.titre);
      txt(def.maison.map((m) => "– " + m[0] + " : " + m[1] + " (" + m[2] + ").").join("\n"));
    });

    const journal = d.seances.filter((x) => x.statut !== "prevue" && (x.date || x.fait || x.etat || Object.keys(x.axes).length)).sort(SE.ordre);
    const aVenir = d.seances.filter((x) => x.statut === "prevue" && x.date >= B.aujourdhui()).sort(SE.ordre);
    if (journal.length || aVenir.length) {
      h(2, "Journal des séances");
      const faites = journal.filter((x) => x.statut === "faite").length, annulees = journal.length - faites;
      txt(faites + " séance" + (faites > 1 ? "s" : "") + " faite" + (faites > 1 ? "s" : "") + (annulees ? ", " + annulees + " annulée" + (annulees > 1 ? "s" : "") + " ou absence" + (annulees > 1 ? "s" : "") : "") + "." +
        (aVenir.length ? " Prochaines séances prévues : " + aVenir.slice(0, 8).map((x) => B.dateCourte(x.date) + (x.heure ? " à " + x.heure.replace(":", " h ") : "")).join(", ") + (aVenir.length > 8 ? "…" : "") + "." : ""));
      const etat = (x) => { if (x.statut === "annulee") return "✗ Annulée ou absent"; const e = SE.ETATS.find((y) => y[0] === x.etat); return e ? e[2] + " " + e[1] : "Faite"; };
      const contenu = (x) => {
        const l = [];
        const axes = AXES.filter((ax) => x.axes[ax.id] === "oui").map((ax) => ax.titre);
        if (axes.length) l.push({ t: axes.join(", "), b: true });
        if (x.fait) l.push({ t: (l.length ? "\n" : "") + x.fait });
        if (x.prochaine) l.push({ t: (l.length ? "\n" : "") + "Prochaine fois : " + x.prochaine, i: true });
        return l.length ? l : [{ t: "–" }];
      };
      const adapte = d.adaptation.actif === "oui";
      if (journal.length) blocs.push({ type: "tableau", largeurs: adapte ? [0.13, 0.12, 0.35, 0.2, 0.2] : [0.15, 0.15, 0.7], petit: true, lignes: [
        { entete: true, cellules: ["Date", "Séance", "Travaillé, notes"].concat(adapte ? ["A aidé", "Difficile"] : []).map((t) => c(t, { gras: true, fond: "entete" })) },
      ].concat(journal.map((x) => ({ cellules: [c(B.dateCourte(x.date) || "–"), c(etat(x)), c(contenu(x))].concat(adapte ? [c(x.aide || "–"), c(x.difficile || "–")] : []) }))) });
    }
    if (d.pco.actif === "oui" && texte(d.pco.notes).trim()) { h(3, "Notes sur le parcours de la plateforme"); txt(d.pco.notes); }

    if (texte(p.s.notes).trim()) { h(2, "Notes"); txt(p.s.notes); }
    const sig = reg.praticiens[reg.signataire] || reg.praticiens[0];
    if (sig && (sig.nom || sig.titre)) blocs.push({ type: "signature", texte: [sig.nom, sig.titre].filter(Boolean).join(", ") });
    return Object.assign({ titre: "Plan de suivi" + (nomComplet ? " – " + nomComplet : ""), blocs: blocs }, B.papier(reg));
  }

  /* ================= Livret d'activités pour les parents ================= */

  const JOURS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];

  function modeleLivret(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const a = B.accords(d);
    const plan = planning(d, reg);
    const c = (t, o) => B.cellule(t, o);
    const prenom = texte(d.prenom).trim();
    const blocs = [
      { type: "titre", texte: "Mon carnet d'activités" + (prenom ? " : " + prenom : "") },
      { type: "p", runs: [{ t: "À faire à la maison, entre deux séances d'ergothérapie", i: true }] },
    ];
    const h = (niveau, t) => blocs.push({ type: "h", niveau: niveau, texte: t });
    const txt = (t) => blocs.push.apply(blocs, B.texteVersBlocs(t));

    const images = d.adaptation.actif === "oui";
    h(2, "Pour les parents");
    txt("Ces petites activités prolongent le travail des séances. Quelques minutes suffisent : c'est la régularité qui compte, pas la durée.\n" +
      "– Choisissez un moment calme, quand " + a.sujetMin + " n'est pas trop fatigué" + a.e + ".\n" +
      "– Proposez l'activité comme un jeu, et arrêtez si elle devient une source de conflit.\n" +
      "– Félicitez l'effort plus que le résultat.\n" +
      (images ? "– Montrez l'image avant de commencer, faites l'activité toujours au même moment et cochez la case avec " + a.sujetMin + " quand c'est fini.\n" : "") +
      "– Cochez le tableau de la semaine et notez ce qui a aidé : nous en parlerons à la prochaine séance.");

    const activites = [];
    plan.axes.forEach((x) => {
      const def = AXES.find((y) => y.id === x.id);
      const picto = PICTOS_AXES[def.id] || "⭐";
      h(2, images ? picto + " " + def.parents : def.parents);
      def.maison.forEach((m) => {
        if (images) {
          blocs.push({ type: "tableau", largeurs: [0.16, 0.84], lignes: [{ cellules: [
            c([{ t: picto, taille: 52 }], { align: "center" }),
            c([{ t: m[0], b: true, taille: 24 }, { t: "\n" + m[1] }, { t: "\nQuand : " + m[2] + ".", i: true }]),
          ] }] });
        } else {
          blocs.push({ type: "p", runs: [{ t: m[0] + " : ", b: true }, { t: m[1] }] });
          blocs.push({ type: "p", runs: [{ t: "Quand : " + m[2] + ".", i: true }], petit: true });
        }
        activites.push(images ? picto + " " + m[0] : m[0]);
      });
    });
    if (!activites.length) txt("[Les activités apparaîtront ici quand les axes de travail seront choisis dans l'onglet Compte rendu.]");

    const lignes = activites.slice(0, 8);
    [1, 2].forEach((semaine) => {
      h(2, "Mon tableau, semaine " + semaine);
      blocs.push({ type: "tableau", largeurs: [0.37].concat(JOURS.map(() => 0.09)), lignes: [
        { entete: true, cellules: [c("Activité", { gras: true, fond: "entete" })].concat(JOURS.map((j) => c(j, { gras: true, fond: "entete", align: "center" }))) },
      ].concat((lignes.length ? lignes : ["", "", ""]).map((t) => ({ cellules: [c(t)].concat(JOURS.map(() => c(""))) })))
        .concat(images ? [{ cellules: [c("Comment ça s'est passé ?", { gras: true })].concat(JOURS.map(() => c("😀\n😐\n😣", { align: "center" }))) }] : []) });
    });
    if (images) txt("Entourez le visage qui correspond à la journée, avec " + a.sujetMin + ".");

    h(2, "Ce que nous avons remarqué");
    blocs.push({ type: "tableau", largeurs: [1], lignes: ["Ce qui a aidé :", "Ce qui a été difficile :", "Questions pour la prochaine séance :"].map((t) => ({ cellules: [c([{ t: t + "\n\n", b: true }])] })) });

    const sig = reg.praticiens[reg.signataire] || reg.praticiens[0];
    if (sig && sig.nom) {
      const contact = [sig.tel, sig.email].filter((x) => texte(x).trim()).join(" – ");
      blocs.push({ type: "p", runs: [{ t: "Votre ergothérapeute : ", b: true }, { t: sig.nom + (contact ? " (" + contact + ")" : "") }] });
    }
    return Object.assign({ titre: "Carnet d'activités" + (prenom ? " – " + prenom : ""), blocs: blocs }, B.papier(reg));
  }

  /* ================= Accueil adapté : documents ================= */

  const PICTOS_AXES = { graphisme: "✏️", vitesse: "⏱️", clavier: "⌨️", motricite: "✂️", posture: "🪑", praxies: "🤸", visuel: "👀", regulation: "🌈", autonomie: "👕" };
  const CASE = "☐";

  function lignePco(d) {
    if (d.pco.actif !== "oui") return [];
    const e = A.etatPco(d, B.aujourdhui());
    const morceaux = [e.faites + " séance" + (e.faites > 1 ? "s" : "") + " notée" + (e.faites > 1 ? "s" : "") + " dans le journal" + (e.prevues ? " sur environ " + e.prevues + " prévues" : "")];
    if (e.echeance) morceaux.push("fin du forfait le " + B.dateCourte(e.echeance) + (e.renouvele ? " (parcours renouvelé)" : ""));
    return [["Plateforme TND", morceaux.join(" ; ") + (texte(d.pco.plateforme).trim() ? " (" + texte(d.pco.plateforme).trim() + ")" : "")]];
  }

  function etapesPlanning(d) { return d.adaptation.planning.map((id) => A.ETAPES.find((e) => e.id === id)).filter(Boolean); }

  function passationsAdaptees(d) {
    const noms = { bhk: B.calculerBHK(d, B.reglagesParDefaut()).nomTest };
    B.TESTS.forEach((t) => { noms[t.id] = t.court; });
    return Object.keys(d.passations).filter((id) => noms[id] && (id === "bhk" || (d.tests[id] && d.tests[id].fait === "oui")))
      .map((id) => [noms[id], A.libellesPassation(d.passations[id])]).filter((x) => x[1].length);
  }

  function praticienne(reg) { return reg.praticiens[reg.signataire] || reg.praticiens[0] || { nom: "" }; }
  function prenomDe(nom) { const t = texte(nom).trim(); return t ? t.split(/\s+/)[0] : ""; }
  function contact(reg) {
    const sig = praticienne(reg);
    if (!sig.nom) return [];
    const coord = [sig.tel, sig.email].filter((x) => texte(x).trim()).join(" – ");
    return [{ type: "p", runs: [{ t: "Votre ergothérapeute : ", b: true }, { t: sig.nom + (coord ? " (" + coord + ")" : "") }] }];
  }

  // Questionnaire vierge à remettre aux parents avant le premier rendez-vous.
  function modeleQuestionnaire(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const c = (t, o) => B.cellule(t, o);
    const prenom = texte(d.prenom).trim();
    const blocs = [
      { type: "titre", texte: "Pour bien accueillir votre enfant" },
      { type: "p", runs: [{ t: "Ce questionnaire nous aide à préparer la rencontre avec " + (prenom || "votre enfant") + " pour qu'elle se passe au mieux. Répondez seulement à ce que vous souhaitez : il n'y a pas de bonne ou de mauvaise réponse. Vous pouvez le rapporter au premier rendez-vous ou nous le transmettre avant." }] },
      { type: "h", niveau: 2, texte: "Comment votre enfant communique-t-il ?" },
      { type: "tableau", largeurs: [0.08, 0.92], lignes: A.COMMUNICATION.map((x) => ({ cellules: [c(CASE, { align: "center" }), c(x[1])] })) },
      { type: "p", runs: [{ t: "Précisions : ", b: true }, { t: "……………………………………………………………………………………" }] },
      { type: "h", niveau: 2, texte: "Au quotidien" },
    ];
    A.QUESTIONS.forEach((q) => {
      blocs.push({ type: "h", niveau: 3, texte: q.parents });
      if (q.exemple) blocs.push({ type: "p", petit: true, runs: [{ t: "Par exemple : " + q.exemple + ".", i: true }] });
      blocs.push({ type: "tableau", largeurs: [1], lignes: [{ cellules: [c("\n\n\n")] }] });
    });
    blocs.push({ type: "h", niveau: 2, texte: "Sensations" });
    blocs.push({ type: "p", runs: [{ t: "Pour chaque ligne, cochez ce qui ressemble le plus à votre enfant." }] });
    blocs.push({ type: "tableau", largeurs: [0.4, 0.2, 0.2, 0.2], lignes: [
      { entete: true, cellules: [c("Sensations", { gras: true, fond: "entete" })].concat(A.REACTIONS.map((r) => c(r[1], { gras: true, fond: "entete", align: "center" }))) },
    ].concat(A.SENS.map((x) => ({ cellules: [c(x[1])].concat(A.REACTIONS.map(() => c(CASE, { align: "center" }))) }))) });
    blocs.push({ type: "p", runs: [{ t: "Rempli par : ……………………………………………… le ……………………" }] });
    blocs.push.apply(blocs, contact(reg));
    return Object.assign({ titre: "Questionnaire d'accueil" + (prenom ? " – " + prenom : ""), blocs: blocs }, B.papier(reg));
  }

  // Fiche « Ce qui aide » : réponses des parents et repères du journal des séances.
  function modeleCeQuiAide(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const c = (t, o) => B.cellule(t, o);
    const prenom = texte(d.prenom).trim();
    const paires = A.ceQuiAide(d);
    const blocs = [
      { type: "titre", texte: "Ce qui aide " + (prenom || "l'enfant") },
      { type: "p", petit: true, runs: [{ t: "Fiche à relire avant chaque séance. À partager seulement avec l'accord des parents.", i: true }] },
    ];
    if (paires.length) blocs.push({ type: "tableau", largeurs: [0.3, 0.7], lignes: paires.map((x) => ({ cellules: [c(x[0], { gras: true }), c(x[1])] })) });
    else blocs.push({ type: "p", runs: [{ t: "[Reportez les réponses des parents dans l'onglet Accueil adapté.]" }] });
    const etapes = etapesPlanning(d);
    if (etapes.length) blocs.push({ type: "p", runs: [{ t: "Déroulé de la séance : ", b: true }, { t: etapes.map((e) => e.picto + " " + e.texte).join("  →  ") }] });
    return Object.assign({ titre: "Ce qui aide" + (prenom ? " – " + prenom : ""), blocs: blocs }, B.papier(reg));
  }

  // Planning de la séance en images, avec deux cartes à découper.
  function modelePlanningImages(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const c = (t, o) => B.cellule(t, o);
    const prenom = texte(d.prenom).trim();
    const etapes = etapesPlanning(d);
    const blocs = [{ type: "titre", texte: "Ma séance" + (prenom ? " : " + prenom : "") }];
    if (etapes.length) {
      blocs.push({ type: "tableau", largeurs: [0.22, 0.58, 0.2], lignes: etapes.map((e) => ({ cellules: [
        c([{ t: e.picto, taille: 64 }], { align: "center" }),
        c([{ t: e.texte, taille: 36, b: true }]),
        c([{ t: CASE, taille: 48 }], { align: "center" }),
      ] })) });
    } else blocs.push({ type: "p", runs: [{ t: "[Choisissez les étapes dans l'onglet Accueil adapté.]" }] });
    blocs.push({ type: "p", petit: true, runs: [{ t: "Cartes à découper : l'enfant les montre quand il a besoin d'une pause ou d'aide.", i: true }] });
    blocs.push({ type: "tableau", largeurs: [0.5, 0.5], lignes: [{ cellules: [
      c([{ t: "⏸️", taille: 64 }, { t: "\nPause", taille: 36, b: true }], { align: "center" }),
      c([{ t: "✋", taille: 64 }, { t: "\nJ'ai besoin d'aide", taille: 36, b: true }], { align: "center" }),
    ] }] });
    return Object.assign({ titre: "Planning de séance" + (prenom ? " – " + prenom : ""), blocs: blocs }, B.papier(reg));
  }

  // « Ma visite chez l'ergothérapeute » : courte histoire à lire avec l'enfant avant le rendez-vous.
  function modeleVisite(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const c = (t, o) => B.cellule(t, o);
    const prenom = texte(d.prenom).trim();
    const ergo = prenomDe(praticienne(reg).nom) || "l'ergothérapeute";
    const Ergo = ergo.charAt(0).toUpperCase() + ergo.slice(1);
    const v = d.adaptation.visite;
    const date = B.dateLongue(v.date || d.passation);
    const ville = texte(v.lieu).trim() || A.villeCabinet(reg.cabinet.adresse);
    const etapes = etapesPlanning(d);
    const gros = (t) => ({ type: "p", runs: [{ t: t, taille: 30 }] });
    const blocs = [{ type: "titre", texte: "Ma visite chez l'ergothérapeute" }];
    if (prenom) blocs.push(gros("Je m'appelle " + prenom + "."));
    blocs.push(gros((date ? "Le " + date + ", je" : "Bientôt, je") + " vais voir " + ergo + "." + (ergo !== "l'ergothérapeute" ? " " + ergo + " est ergothérapeute." : "")));
    if (ville) blocs.push(gros("Son cabinet est à " + ville + "."));
    if (reg.photoCabinet) blocs.push({ type: "photo", donnees: reg.photoCabinet.donnees, l: reg.photoCabinet.l, h: reg.photoCabinet.h, alt: "Le cabinet", largeurCm: 12 });
    blocs.push(gros("J'y vais avec " + (texte(v.accompagnant).trim() || "mes parents") + "."));
    blocs.push(gros("D'abord, j'attends un peu dans la salle d'attente. Je peux apporter un jouet ou un livre."));
    blocs.push(gros(Ergo + " vient me chercher et me dit bonjour."));
    blocs.push(gros("Dans la salle, il y a une table, des crayons et des jeux."));
    if (etapes.length) {
      blocs.push(gros("Voici ce que nous allons faire :"));
      blocs.push({ type: "tableau", largeurs: [0.18, 0.82], lignes: etapes.map((e) => ({ cellules: [c([{ t: e.picto, taille: 48 }], { align: "center" }), c([{ t: e.texte, taille: 30 }])] })) });
    }
    blocs.push(gros("Si j'ai besoin d'une pause, je peux le dire ou montrer la carte « pause »."));
    blocs.push(gros("Je n'ai pas besoin de tout réussir : " + ergo + " regarde comment je fais, pour m'aider ensuite."));
    blocs.push(gros("À la fin, je dis au revoir et je rentre à la maison."));
    blocs.push({ type: "p", petit: true, runs: [{ t: "Pour les parents : lisez cette page avec votre enfant quelques jours avant le rendez-vous, puis le jour même.", i: true }] });
    return Object.assign({ titre: "Ma visite" + (prenom ? " – " + prenom : ""), blocs: blocs }, B.papier(reg));
  }

  // Feuille de passation de l'EViC : déroulé, dictée à lire, grille d'observation (adulte) et texte à recopier (enfant).
  function modeleEvic(dossier, reglages) {
    const d = B.normaliserDossier(dossier);
    const reg = B.normaliserReglages(reglages);
    const k = d.clavier;
    const o = { mot: C.motEffectif(k), texte: k.texte, ecran: k.ecran };
    const outil = k.texte !== "bhk";
    const c = (t, opt) => B.cellule(t, opt);
    const nom = [texte(d.prenom).trim(), texte(d.nom).trim().toUpperCase()].filter(Boolean).join(" ");
    const noms = { "main-copie": "Copie à la main", "main-repetition": "Répétition du mot à la main", copie: "Copie au clavier", repetition: "Répétition du mot au clavier", dictee: "Dictée au clavier" };
    const blocs = [
      { type: "titre", texte: "EViC – feuille de passation" },
      { type: "p", runs: [{ t: "Enfant : ", b: true }, { t: nom || "……………………………" }, { t: "   Classe : ", b: true }, { t: d.groupe || "………" }, { t: "   Date : ", b: true }, { t: "……………" }] },
      { type: "p", runs: [{ t: "Matériel : ", b: true }, { t: C.MATERIELS.map((m) => CASE + " " + m[1].toLowerCase()).join("   ") }] },
      { type: "h", niveau: 2, texte: "Déroulé (environ 30 minutes)" },
      { type: "p", runs: [{ t: "Dans l'outil : Écriture › Clavier › « Commencer la passation ». L'enfant passe les épreuves seul sur l'appareil ; le chronomètre démarre à la première lettre (au toucher de « C'est parti ! » pour les épreuves sur papier) et s'arrête seul avec un signal sonore. Pour faire une pause : appui long sur « Adulte », en haut à droite, ou touche Échap. " + C.ENCOURAGER }] },
      { type: "tableau", largeurs: [0.05, 0.2, 0.08, 0.5, 0.17], lignes: [
        { entete: true, cellules: [c("", { fond: "entete" }), c("Épreuve", { gras: true, fond: "entete" }), c("Durée", { gras: true, fond: "entete", align: "center" }), c("Ce que l'enfant entend, ce que vous faites", { gras: true, fond: "entete" }), c("Mots écrits", { gras: true, fond: "entete", align: "center" })] },
      ].concat(C.ORDRE.map((id, i) => ({ cellules: [
        c(String(i + 1), { align: "center" }), c(noms[id], { gras: true }), c(C.ENFANT[id].duree / 60 + " min", { align: "center" }),
        { runs: [{ t: "À dire : ", b: true }, { t: C.consigneEnfant(id, o), i: true }, { t: "\n" + C.consigneAdulte(id, o) }] },
        c(C.ENFANT[id].papier ? "………" : "compté par l'outil", { align: "center" }),
      ] }))) },
      { type: "h", niveau: 2, texte: outil ? "Dictée à lire : « " + C.TEXTES.dictee.titre + " »" : "Dictée" },
    ];
    if (outil) {
      blocs.push({ type: "p", petit: true, runs: [{ t: "Lisez un groupe à voix claire ; attendez que l'enfant ait fini de le taper pour lire le suivant ; répétez une fois s'il le demande. Ne dictez pas la ponctuation. Au bout du texte, reprenez au début." }] });
      const g = C.TEXTES.dictee.groupes, moitie = Math.ceil(g.length / 2);
      blocs.push({ type: "tableau", largeurs: [0.06, 0.44, 0.06, 0.44], lignes: g.slice(0, moitie).map((x, i) => ({ cellules: [
        c(String(i + 1), { align: "center" }), { runs: [{ t: x, taille: 24 }] },
        c(g[moitie + i] ? String(moitie + i + 1) : "", { align: "center" }), { runs: [{ t: g[moitie + i] || "", taille: 24 }] },
      ] })) });
    } else {
      blocs.push({ type: "p", runs: [{ t: "Dictez le texte du BHK sur votre exemplaire, par groupes de 3 à 5 mots, avec les mêmes règles : un groupe à la fois, répété une fois si besoin, sans dicter la ponctuation." }] });
    }
    blocs.push({ type: "p", runs: [{ t: "Mot à répéter : ", b: true }, { t: o.mot, taille: 26, b: true }] });
    blocs.push({ type: "h", niveau: 2, texte: "Observation pendant les épreuves" });
    const ligneObs = (titre, valeurs) => ({ cellules: [c(titre, { gras: true }), c(valeurs.map((v) => CASE + " " + v).join("   "))] });
    blocs.push({ type: "tableau", petit: true, largeurs: [0.26, 0.74], lignes: [
      ligneObs("Doigts", C.DOIGTES.map((x) => x[1])),
      ligneObs("Mains", C.OBSERVATIONS[0].valeurs.map((v) => v[2].toLowerCase())),
      ligneObs("Regard", C.REGARDS.map((x) => x[1])),
    ].concat(C.OBSERVATIONS.slice(1).map((ob) => ligneObs(ob.titre, ob.valeurs.map((v) => v[2].toLowerCase()))))
      .concat([ligneObs("Attitude", C.ATTITUDES.map((a) => a[2].toLowerCase())), ligneObs("Fonctions utilisées", C.FONCTIONS.slice(0, 4).map((f) => f[2].toLowerCase()))])
      .concat([{ cellules: [c("Notes", { gras: true }), c("\n\n\n")] }]) });
    blocs.push({ type: "p", petit: true, runs: [{ t: C.SOURCE.texte + " Textes de copie et de dictée écrits pour l'outil, libres de droits." }] });
    if (outil) {
      blocs.push({ type: "saut" });
      blocs.push({ type: "p", petit: true, runs: [{ t: "EViC – texte à recopier" }] });
      blocs.push({ type: "titre", texte: C.TEXTES.copie.titre });
      blocs.push({ type: "p", grand: true, runs: [{ t: C.TEXTES.copie.texte, taille: 32 }] });
    }
    return Object.assign({ titre: "EViC – feuille de passation" + (nom ? " – " + nom : ""), blocs: blocs }, B.papier(reg));
  }

  return {
    AXES, FREQUENCES, DUREES, suiviVide, normaliserSuivi, axesProposes, parametres, planning, analyse, modeleSuivi, modeleLivret, ajouterJours,
    PICTOS_AXES, modeleQuestionnaire, modeleCeQuiAide, modelePlanningImages, modeleVisite, passationsAdaptees, modeleEvic,
  };
});
