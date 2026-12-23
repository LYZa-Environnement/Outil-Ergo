/*
 * Outil Ergo : le compte rendu est écrit sans sigle ni abréviation.
 * Remplace les sigles (bilans, école, santé, classes) par leur nom complet, avec l'article qui convient :
 * « au BHK » → « à l'échelle d'évaluation rapide de l'écriture ». Un texte déjà développé n'est pas modifié.
 * Aucune dépendance : utilisable dans la page et dans les tests Node.
 */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Sigles = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const LET = "A-Za-zÀ-ÖØ-öø-ÿŒœ";
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // [motif, genre, nom, { p: pluriel, deja: nom déjà écrit juste avant ou juste après, sans: précision devenue inutile entre parenthèses }]
  const LISTE = [
    ["BHK ado", "f", "échelle d'évaluation rapide de l'écriture chez l'adolescent", { deja: "échelle d'évaluation rapide", sans: "écriture" }],
    ["BHK", "f", "échelle d'évaluation rapide de l'écriture", { deja: "échelle d'évaluation rapide", sans: "écriture" }],
    ["DTVP-?3", "m", "test de développement de la perception visuelle", { deja: "test de développement de la perception", sans: "perception visuelle" }],
    ["NEPSY(?:-?(?:II|2))?", "m", "bilan neuropsychologique de l'enfant", {}],
    ["M-?ABC(?:-?[23])?", "f", "batterie d'évaluation du mouvement chez l'enfant", { deja: "batterie d'évaluation du mouvement", sans: "motricité" }],
    ["Man\\.?O\\.?S(?: 3\\.0)?", "m", "test de manipulation des outils scolaires", { deja: "test de manipulation des outils", sans: "outils scolaires" }],
    ["E[Vv][Ii]C", "f", "évaluation de la vitesse de frappe au clavier", { deja: "évaluation de la (?:vitesse de )?frappe", sans: "frappe au clavier" }],
    ["OTIPIS", "p", "observations cliniques sensorielles", { deja: "observations cliniques" }],
    ["ESO", "m", "profil d'engagement sensori-occupationnel", { deja: "engagement sensori-occupationnel" }],
    ["SensOT-dir", "m", "outil d'auto-évaluation des sensations", {}],
    ["DCDQ(?:-FE)?", "m", "questionnaire sur le développement de la coordination", { deja: "questionnaire sur le développement de la coordination", sans: "coordination" }],
    ["MCRO", "f", "mesure canadienne du rendement occupationnel", { deja: "mesure canadienne du rendement" }],
    ["OT['’]Hope", "m", "outil d'auto-évaluation des occupations", { deja: "outil d'autodétermination|auto-évaluation des occupations" }],
    ["TDC", "m", "trouble développemental de la coordination", { p: "troubles développementaux de la coordination", deja: "troubles? développementa(?:l|ux) de la coordination" }],
    ["TDAH", "m", "trouble du déficit de l'attention avec ou sans hyperactivité", { p: "troubles du déficit de l'attention avec ou sans hyperactivité" }],
    ["TDA/H", "m", "trouble du déficit de l'attention avec ou sans hyperactivité", {}],
    ["TDA", "m", "trouble du déficit de l'attention", {}],
    ["TSA", "m", "trouble du spectre de l'autisme", { p: "troubles du spectre de l'autisme" }],
    ["TND", "m", "trouble du neurodéveloppement", { p: "troubles du neurodéveloppement", deja: "neurodéveloppement" }],
    ["TSLA", "m", "trouble spécifique du langage et des apprentissages", { p: "troubles spécifiques du langage et des apprentissages" }],
    ["HPI", "m", "haut potentiel intellectuel", {}],
    ["QI", "m", "quotient intellectuel", {}],
    ["WISC(?:-?(?:V|IV|5|4))?", "f", "échelle d'intelligence de Wechsler pour enfants", {}],
    ["AESH", "m", "accompagnant d'élève en situation de handicap", { f: "accompagnante d'élève en situation de handicap", p: "accompagnants d'élèves en situation de handicap" }],
    ["AVS", "m", "auxiliaire de vie scolaire", { f: "auxiliaire de vie scolaire", p: "auxiliaires de vie scolaire" }],
    ["ATSEM", "m", "agent territorial spécialisé des écoles maternelles", {}],
    ["PAP", "m", "plan d'accompagnement personnalisé", { p: "plans d'accompagnement personnalisé" }],
    ["PPRE", "m", "programme personnalisé de réussite éducative", {}],
    ["PPS", "m", "projet personnalisé de scolarisation", {}],
    ["PAI", "m", "projet d'accueil individualisé", {}],
    ["ESS", "f", "équipe de suivi de la scolarisation", {}],
    ["GEVA-?[Ss]co|GEVASCO", "m", "guide d'évaluation des besoins de scolarisation", {}],
    ["ULIS", "f", "unité localisée pour l'inclusion scolaire", {}],
    ["SEGPA", "f", "section d'enseignement général et professionnel adapté", {}],
    ["RASED", "m", "réseau d'aides spécialisées aux élèves en difficulté", {}],
    ["MDPH", "f", "maison départementale des personnes handicapées", {}],
    ["AEEH", "f", "allocation d'éducation de l'enfant handicapé", {}],
    ["PCH", "f", "prestation de compensation du handicap", {}],
    ["PCO", "f", "plateforme de coordination et d'orientation", { deja: "plateforme de coordination" }],
    ["CMPP", "m", "centre médico-psycho-pédagogique", {}],
    ["CMP", "m", "centre médico-psychologique", {}],
    ["CAMSP", "m", "centre d'action médico-sociale précoce", {}],
    ["SESSAD", "m", "service d'éducation spéciale et de soins à domicile", {}],
    ["IME", "m", "institut médico-éducatif", {}],
    ["PMI", "f", "protection maternelle et infantile", {}],
    ["CHU", "m", "centre hospitalier universitaire", {}],
    ["ORL", "m", "oto-rhino-laryngologiste", {}],
    ["IRM", "f", "imagerie par résonance magnétique", {}],
    ["EPS", "f", "éducation physique et sportive", {}],
    ["CP", "m", "cours préparatoire", {}],
    ["CE1", "m", "cours élémentaire première année", {}],
    ["CE2", "m", "cours élémentaire deuxième année", {}],
    ["CM1", "m", "cours moyen première année", {}],
    ["CM2", "m", "cours moyen deuxième année", {}],
    ["GSM?", "f", "grande section de maternelle", {}],
    ["NS", "f", "note standard", { p: "notes standard", deja: "notes? standard" }],
    ["DS", "f", "déviation standard", { p: "déviations standard", deja: "déviations? standard" }],
    ["RDV|[Rr]dv", "m", "rendez-vous", { p: "rendez-vous" }],
  ];

  const ARTICLES = "de la |de l['’]|à la |à l['’]|la |le |les |l['’]|du |des |aux |au |une |un |cette |cet |ce |son |sa |de |d['’]";
  function voyelle(s) { return /^[aeiouyéèêâîôœh]/i.test(s); }
  // Article qui convient au nom complet, d'après celui qui précédait le sigle.
  function article(a, genre, nom) {
    const b = a.trim().toLowerCase().replace("’", "'"), f = genre === "f", v = voyelle(nom);
    const t = b === "le" || b === "la" || b === "l'" ? (v ? "l'" : f ? "la " : "le ")
      : b === "du" || b === "de la" || b === "de l'" ? (v ? "de l'" : f ? "de la " : "du ")
      : b === "au" || b === "à la" || b === "à l'" ? (v ? "à l'" : f ? "à la " : "au ")
      : b === "un" || b === "une" ? (f ? "une " : "un ")
      : b === "ce" || b === "cet" || b === "cette" ? (f ? "cette " : v ? "cet " : "ce ")
      : b === "son" || b === "sa" ? (f && !v ? "sa " : "son ")
      : b === "de" || b === "d'" ? (v ? "d'" : "de ") : a;
    return /^[A-ZÀ]/.test(a) ? maj(t) : t;
  }
  function pluriel(a, nom) {
    const b = a.trim().toLowerCase().replace("’", "'");
    const t = /^(le|la|l'|les)$/.test(b) ? "les " : /^(du|de la|de l'|des)$/.test(b) ? "des " : /^(au|à la|à l'|aux)$/.test(b) ? "aux " : /^(de|d')$/.test(b) ? (voyelle(nom) ? "d'" : "de ") : a;
    return /^[A-ZÀ]/.test(a) ? maj(t) : t;
  }
  function debut(t, i) { return /(?:^|[.!?…]\s+|\n\s*|^\s*[–•-]\s+|\n\s*[–•-]\s+|\[)$/.test(t.slice(0, i)); }

  const REGLES = LISTE.map((x) => ({
    genre: x[1], nom: x[2], o: x[3],
    seul: new RegExp("(^|[^" + LET + "0-9])((?:" + ARTICLES + ")?)(" + x[0] + ")(?![" + LET + "0-9]|['’.-][" + LET + "0-9])", "g"),
    paren: new RegExp(" ?\\((?:" + x[0] + ")\\)", "g"),
    titre: x[3].deja ? new RegExp("(^|[^" + LET + "0-9])(?:(?:l['’]|le |la )?(?:" + x[0] + ")) ?(?:[:,]|\\() ?(?=(?:" + x[3].deja + "))", "gi") : null,
  }));

  // Tournures à traiter avant les sigles eux-mêmes.
  function preparer(t) {
    return t
      .replace(/ \(d['’]après le CHaP\)/g, "")
      .replace(/([Oo]bservations cliniques)(?: \(OTIPIS\)| OTIPIS)/g, "$1").replace(/ \(OTIPIS\)/g, "").replace(/Cotation OTIPIS/g, "Cotation des observations cliniques")
      .replace(/\b([Aa])u Ajuriaguerra/g, (x, a) => (a === "A" ? "À" : "à") + " l'Ajuriaguerra").replace(/\b([Ll])e Ajuriaguerra/g, "$1'Ajuriaguerra").replace(/\b([Dd])u Ajuriaguerra/g, "$1e l'Ajuriaguerra")
      .replace(/épreuves de (?=C[PEM])/g, "épreuves du ").replace(/épreuves de 6e/g, "épreuves de sixième")
      .replace(/\(PCO TND (\d\w{1,2})\)/g, "(département $1)").replace(/,? D\.E\.?(?![A-Za-z])/g, " (diplôme d'État)")
      .replace(/\bProfil ESO\b/g, "Profil d'engagement sensori-occupationnel")
      .replace(/\bNormes BHK/g, "Normes du BHK")
      .replace(/\bEVA (\d+(?:,\d+)?)\/10/g, "$1 sur 10 sur l'échelle visuelle analogique").replace(/(\d\/10) \(EVA\)/g, "$1 sur l'échelle visuelle analogique").replace(/\bEVA\b/g, "échelle visuelle analogique")
      .replace(/(:\s*)RAS\b/g, "$1rien à signaler").replace(/\bRAS\b/g, (x, i, s) => (debut(s, i) ? "Rien à signaler" : "rien à signaler"))
      .replace(/(\d+(?:,\d+)?)\s*DS\b/g, (x, n) => n + (parseFloat(n.replace(",", ".")) >= 2 ? " déviations standard" : " déviation standard"))
      .replace(/([A-Za-zÀ-ÿ)]) DS (?:&lt;|<) ?([−+-]?\d+(?:,\d+)?)/g, "$1 : déviation standard inférieure à $2")
      // « cubes DS −1,67 » : « cubes à −1,67 déviation standard ».
      .replace(new RegExp("([" + LET + ")]+) DS ([−+-]?\\d+(?:,\\d+)?)", "g"), (x, m, n) => (/^(?:une|de|la|sa|en|et|soit|Temps|temps)$/.test(m) ? x : m + " à " + n + (Math.abs(parseFloat(n.replace("−", "-").replace(",", "."))) >= 2 ? " déviations standard" : " déviation standard")))
      .replace(/\bDS (?=[−+-]?\d)/g, (x, i, s) => (debut(s, i) ? "Déviation standard de " : "déviation standard de "))
      .replace(/\bréév\.?(?![a-zà-ÿ])/g, "réévaluation").replace(/\bcar\. /g, "caractères ")
      .replace(/(^|[^\d/,])([3-6])(?:e|è|ème|ème)(?![A-Za-zÀ-ÿ])(?! (?:percentile|séance|fois|étage|jour|mois|année|avant|ligne|exercice|édition|version))/g,
        (x, a, n) => a + ({ 6: "sixième", 5: "cinquième", 4: "quatrième", 3: "troisième" })[n])
      .replace(/(\d) ?min\b\.?(?=$|[^A-Za-zÀ-ÿ])/g, (x, n, i, s) => n + (/(?:^|[^\d,])1$/.test(s.slice(0, i + 1)) ? " minute" : " minutes") + (/\.$/.test(x) && i + x.length === s.length ? "." : ""))
      .replace(/(\d) s\b(?!['’])/g, (x, n, i, s) => n + (/(?:^|[^\d,])[01]$/.test(s.slice(0, i + 1)) ? " seconde" : " secondes"))
      .replace(/(\d) ?h\b(?! ?\d)(?!['’])/g, (x, n, i, s) => n + (/(?:^|[^\d,])1$/.test(s.slice(0, i + 1)) ? " heure" : " heures"))
      .replace(/\bDrs? (?=[A-ZÀ-Ý])/g, (x, i, s) => (debut(s, i) ? "Docteur " : "docteur ")).replace(/\bDr\. (?=[A-ZÀ-Ý])/g, "docteur ")
      .replace(/\bMme (?=[A-ZÀ-Ý])/g, "Madame ").replace(/\bM\. (?=[A-ZÀ-Ý][a-zà-ÿ])/g, "Monsieur ").replace(/\bMlle (?=[A-ZÀ-Ý])/g, "Mademoiselle ")
      .replace(/\b(par |p\. ?)ex\.(?= |$)/g, "par exemple").replace(/\bcf\.? /g, "voir ")
      .replace(/\btjs\b/g, "toujours").replace(/\bbcp\b/g, "beaucoup").replace(/\bqd\b/g, "quand").replace(/\bpb\b/g, "problème").replace(/\bpbs\b/g, "problèmes");
  }

  function developper(texte) {
    if (typeof texte !== "string" || !texte) return texte;
    let t = preparer(texte);
    REGLES.forEach((r) => {
      const deja = r.o.deja ? new RegExp("(?:" + r.o.deja + ")[^.\\n]{0,90}$", "i") : null;
      // « … de la coordination (TDC) » : le nom est déjà écrit, la parenthèse disparaît.
      if (deja) t = t.replace(r.paren, (x, i, s) => (deja.test(s.slice(Math.max(0, i - 220), i)) ? "" : x));
      // « DTVP-3 : test de développement de… » : on garde le nom.
      if (r.titre) t = t.replace(r.titre, (x, av) => av + "\u0001");
      t = t.replace(r.seul, (x, av, art, sigle, i, s) => {
        const pl = r.genre === "p" || (r.o.p && /^(les|des|aux) $/i.test(art));
        const fem = r.o.f && /^(une|la|cette|sa) $/i.test(art);
        const nom = pl ? r.o.p || r.nom : fem ? r.o.f : r.nom;
        const tete = art ? (pl ? pluriel(art, nom) : article(art, fem ? "f" : r.genre, nom)) : "";
        return av + tete + (!art && debut(s, i + av.length) ? maj(nom) : nom);
      });
      if (r.o.sans) t = t.split(r.nom + " (" + r.o.sans + ")").join(r.nom).split(maj(r.nom) + " (" + r.o.sans + ")").join(maj(r.nom));
    });
    t = t.replace(/\u0001(.)/g, (x, c, i, s) => (debut(s, i) ? c.toUpperCase() : c)).replace(/\u0001/g, "");
    // Parenthèse fermante restée après un nom sorti de sa parenthèse : « OT'Hope (outil d'… de besoins) ».
    return t.split("\n").map((l) => { const o = (l.match(/\(/g) || []).length, f = (l.match(/\)/g) || []).length, o0 = (texte.match(/\(/g) || []).length, f0 = (texte.match(/\)/g) || []).length; return f === o + 1 && o0 === f0 ? l.replace(/\)/, "") : l; }).join("\n");
  }

  // Développe tous les textes d'un document (titres, paragraphes, tableaux, légendes).
  function developperModele(m) {
    const passer = (x) => {
      if (Array.isArray(x)) return x.forEach(passer);
      if (!x || typeof x !== "object") return;
      ["t", "texte", "alt"].forEach((k) => { if (typeof x[k] === "string") x[k] = developper(x[k]); });
      ["runs", "lignes", "cellules", "items"].forEach((k) => { if (Array.isArray(x[k])) passer(x[k]); });
    };
    passer(m.blocs);
    if (m.entete) m.entete.praticiens = m.entete.praticiens.map((p) => Object.assign({}, p, { lignes: p.lignes.map(developper) }));
    if (m.pied) m.pied = m.pied.map(developper);
    return m;
  }

  // Sigles restants, inconnus de l'outil : signalés à la vérification de l'orthographe.
  function restants(texte, noms) {
    const n = new Set((noms || []).map((x) => x.toUpperCase())), vus = {}, out = [];
    const re = new RegExp("(^|[^" + LET + "0-9.])((?:[A-ZÀ-Ý]\\.){2,}|[A-ZÀ-Ý]{2,}[0-9]*)(?![" + LET + "])", "g");
    let m;
    const t = String(texte || "").replace(/\[[^\]]*\]/g, (x) => " ".repeat(x.length));
    while ((m = re.exec(t))) {
      if (n.has(m[2]) || vus[m[2]] || /^(?:I{1,3}|IV|VI{0,3}|IX|X)$/.test(m[2])) continue;
      vus[m[2]] = true;
      out.push({ type: "sigle", mot: m[2], debut: m.index + m[1].length });
    }
    return out;
  }
  const NOMS = LISTE.map((x) => maj(x[2]));

  return { developper, developperModele, restants, NOMS };
});
