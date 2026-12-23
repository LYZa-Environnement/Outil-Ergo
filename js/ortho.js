/*
 * Outil Ergo : vérification de l'orthographe du compte rendu, sur l'appareil (aucun envoi, aucune IA).
 * Le dictionnaire (js/vendor/dico-fr, 2 Mo) n'est chargé que lorsqu'on lance la vérification.
 * Repère les mots inconnus et les mots répétés ; les accords et la grammaire ne sont pas vérifiés.
 * Aucune dépendance : utilisable dans la page et dans les tests Node.
 */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Ortho = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const L = "A-Za-zÀ-ÖØ-öø-ÿŒœŸ";
  const ELISIONS = /^(?:l|d|j|m|t|s|n|c|qu|jusqu|lorsqu|puisqu|quoiqu|presqu|quelqu)['’]/i;
  // Termes du métier et des bilans absents du dictionnaire.
  const METIER = ("sensorimoteur sensorimotrice sensorimoteurs sensorimotrices visuomoteur visuomotrice visuomotrices visuoconstruction visuoconstructif visuoconstructive visuoattentionnel " +
    "visuoattentionnelle visuospatiaux visuospatiale visuospatiales visuoperceptif visuoperceptive oculomoteur oculomotrice oculomotricité graphomoteur graphomotrice graphomotricité graphomotrices tridigitale " +
    "tridigital quadridigitale pluridigitale bidigitale bimanuel bimanuelle bimanuelles occupationnel occupationnelle occupationnels occupationnelles neurodéveloppemental neurodéveloppementaux neurodéveloppementale " +
    "neurodéveloppementales dyspraxique neuropsychologue neuropsychologues neuropédiatre orthoptiste ergothérapique ergothérapiques hyporéactivité hyperréactivité hyporéactif hyperréactif hyposensibilité " +
    "hypopression hyperpression métacarpophalangienne interphalangienne proprioceptif proprioceptive proprioceptives proprioception vestibulaire kinesthésique barognosie stéréognosie praxies gnosies praxique gnosique antidérapant antidérapante " +
    "shift scratch scratchs timer time stylo-bille mail mails sensori-occupationnel sensori-occupationnelle graphesthésie script cursif Exner Benbow Dunn Ajuriaguerra Lespargot Lefèvere Galbiati Lefévère Renard Hamdi Bourgois Kaplan percentile percentiles " +
    "translinéarité quadripode podal podale hyperflexion hyperextension hyperappui moy closure Closure visuo-motrice visuo-motrices visuo-perceptive visuo-perceptives visuoconstructives préfèrerais réév diadococinésies " +
    "intéroception socio-émotionnel socio-émotionnelle surstimulation Snoezelen neurofeedback tangram géoplan sensori-motrice sensori-motrices Blank the and of definition diagnosis assessment clinical practice recommendations developmental disorder " +
    "Developmental psychometric Psychometric cm mm km kg min sec").split(" ");
  const REPETITIONS_JUSTES = ["nous", "vous", "très", "si", "la", "en"];

  function sansAccents(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae"); }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Liste compacte : mots triés, chacun précédé du nombre de lettres communes avec le précédent (base 36) ; « * » = forme de base.
  function lireDico(brut, plus) {
    const mots = new Set(), base = new Set(), liste = [];
    let prec = "";
    brut.split(" ").forEach((x) => {
      const lemme = x.charCodeAt(x.length - 1) === 42;
      const m = prec.slice(0, parseInt(x.charAt(0), 36)) + (lemme ? x.slice(1, -1) : x.slice(1));
      mots.add(m); liste.push(m); if (lemme) base.add(m);
      prec = m;
    });
    METIER.concat(plus || []).forEach((m) => { if (!mots.has(m)) { mots.add(m); liste.push(m); base.add(m); } });
    return { mots: mots, base: base, liste: liste };
  }

  function connu(dico, m) {
    if (m.length === 1) return true;
    const w = m.replace(/’/g, "'");
    if (dico.mots.has(w)) return true;
    const b = w.toLowerCase();
    if (w !== b && dico.mots.has(b)) return true;
    // Majuscules sans accent en début de phrase (« Ecrit ») : tolérées.
    if (/^E/.test(w) && ["é", "è", "ê"].some((c) => dico.mots.has(c + b.slice(1)))) return true;
    return w.indexOf("-") > 0 && w.split("-").every((p) => !p || connu(dico, p.replace(ELISIONS, "")));
  }

  // Découpe en mots à vérifier : [{ mot, debut }]. Écarte sigles, nombres, adresses, passages entre crochets.
  function motsDe(texte) {
    const t = texte.replace(/\[[^\]]*\]/g, (x) => " ".repeat(x.length)).replace(/\S*(?:@|https?:|www\.)\S*/g, (x) => " ".repeat(x.length));
    const re = new RegExp("[" + L + "]+(?:['’-][" + L + "]+)*", "g"), out = [];
    let m;
    while ((m = re.exec(t))) {
      let mot = m[0], debut = m.index;
      const avant = t.charAt(debut - 1), apres = t.slice(debut + mot.length, debut + mot.length + 2);
      if (/[\d_/]/.test(avant) || /^\d/.test(apres)) continue;
      if (new RegExp("^\\.[" + L + "]").test(apres) || (avant === "." && new RegExp("[" + L + "]").test(t.charAt(debut - 2)))) continue;
      out.push({ mot: mot, debut: debut });
    }
    return { texte: t, mots: out };
  }
  // Début de phrase : une majuscule y est normale ; ailleurs, elle signale un nom propre.
  function debutPhrase(t, i) { const a = t.slice(0, i).replace(/[\s«"“(–-]+$/, ""); return !a || /[.!?:\n…]$/.test(a) || /\n\s*[–•-]?\s*$/.test(t.slice(0, i)); }

  // Anomalies d'un texte : [{ type: "mot" | "repetition", mot, debut }]
  function verifier(dico, texte, ignores) {
    const ign = new Set((ignores || []).map((x) => String(x).toLowerCase()));
    const d = motsDe(texte), out = [];
    let prec = null;
    d.mots.forEach((x) => {
      if (prec && prec.mot.toLowerCase() === x.mot.toLowerCase() && /^[ \u00a0]+$/.test(d.texte.slice(prec.debut + prec.mot.length, x.debut)) && REPETITIONS_JUSTES.indexOf(x.mot.toLowerCase()) < 0 && !/\d/.test(x.mot)) {
        out.push({ type: "repetition", mot: x.mot, debut: prec.debut });
      }
      prec = x;
      let mot = x.mot, debut = x.debut;
      if (connu(dico, mot)) return;
      const el = ELISIONS.exec(mot);
      if (el) { debut += el[0].length; mot = mot.slice(el[0].length); }
      if (connu(dico, mot) || ign.has(mot.toLowerCase()) || ign.has(x.mot.toLowerCase())) return;
      if (/[A-ZÀ-Ý].*[A-ZÀ-Ý]/.test(mot)) return; // sigle ou nom composé
      if (/^[A-ZÀ-Ý]/.test(mot) && !debutPhrase(d.texte, x.debut)) return; // nom propre
      out.push({ type: "mot", mot: mot, debut: debut });
    });
    return out;
  }

  // Distance d'édition avec échange de lettres voisines, abandonnée au-delà de max. Lettre doublée ou simplifiée : demi-coût.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const l = [i]; let mini = i;
      for (let j = 1; j <= b.length; j++) {
        const sup = a[i - 1] === a[i - 2] || a[i - 1] === a[i] ? 0.5 : 1, ins = b[j - 1] === b[j - 2] || b[j - 1] === b[j] ? 0.5 : 1;
        let v = Math.min(p[j] + sup, l[j - 1] + ins, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 0.8);
        l.push(v); if (v < mini) mini = v;
      }
      if (mini > max) return 9;
      p2 = p; p = l;
    }
    return p[b.length];
  }

  // Lettres présentes dans un mot (un bit par lettre) : écarte vite les mots trop différents.
  function masque(s) { let k = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) - 97; if (c >= 0 && c < 26) k |= 1 << c; } return k; }
  function nbBits(x) { let n = 0; while (x) { x &= x - 1; n++; } return n; }

  // Corrections proposées, les plus proches d'abord ; frequents : mots usuels à préférer (Set).
  function suggestions(dico, mot, frequents, nb) {
    const w = mot.toLowerCase(), s = sansAccents(w), max = w.length <= 4 ? 1.2 : 2;
    if (!dico.simples) {
      dico.simples = dico.liste.map((m) => sansAccents(m.toLowerCase()));
      dico.masques = Int32Array.from(dico.simples, masque);
    }
    const ms = masque(s), maxBits = 2 * Math.floor(max + 0.5);
    const l = [];
    for (let i = 0; i < dico.liste.length; i++) {
      const c = dico.simples[i];
      if (Math.abs(c.length - s.length) > max || nbBits(dico.masques[i] ^ ms) > maxBits) continue;
      const e = distance(s, c, max);
      if (e > max) continue;
      const m = dico.liste[i];
      l.push([e + (c === s ? 0 : c.charAt(0) === s.charAt(0) ? 0.1 : 0.7) + (dico.base.has(m) ? 0 : 0.25) - (frequents && frequents.has(m) ? 0.6 : 0) + (/^[A-ZÀ-Ý]/.test(m) && mot === w ? 0.5 : 0) + (m.length < 3 ? 0.5 : 0), m]);
    }
    // Deux mots collés : « lematin » → « le matin ».
    for (let i = 1; i < w.length - 1; i++) {
      const a = w.slice(0, i), b = w.slice(i);
      if (/^(?:le|la|les|un|une|des|du|de|en|et|à|au|aux|son|sa|ses|ne|se|il|elle|est|pas|plus|très|bien)$/.test(a) && b.length > 2 && dico.mots.has(b)) l.push([0.9, a + " " + b]);
    }
    const vus = {};
    return l.sort((x, y) => x[0] - y[0] || x[1].length - y[1].length).map((x) => (/^[A-ZÀ-Ý]/.test(mot) ? maj(x[1]) : x[1])).filter((m) => (vus[m] ? false : (vus[m] = true))).slice(0, nb || 5);
  }

  // Remplace un mot entier ; la première lettre peut être en majuscule ou non (le compte rendu met des majuscules en début de phrase).
  function remplacer(texte, mot, par) {
    const e = mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(^|[^" + L + "])([" + e.charAt(0).toLowerCase() + e.charAt(0).toUpperCase() + "]" + e.slice(1) + ")(?![" + L + "])", "g");
    return texte.replace(re, (t, av, m) => av + (m.charAt(0) === m.charAt(0).toUpperCase() && m.charAt(0) !== m.charAt(0).toLowerCase() ? maj(par) : par.charAt(0).toUpperCase() === par.charAt(0) && mot.charAt(0) === m.charAt(0) ? par : par.charAt(0).toLowerCase() + par.slice(1)));
  }
  function dedoubler(texte, mot) {
    return texte.replace(new RegExp("(^|[^" + L + "])(" + mot + ")[ \\u00a0]+" + mot + "(?![" + L + "])", "gi"), "$1$2");
  }

  return { lireDico, verifier, suggestions, remplacer, dedoubler, sansAccents, distance, METIER };
});
