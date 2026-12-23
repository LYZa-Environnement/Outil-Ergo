// Compte rendu sans sigle ni abréviation.
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../js/sigles.js");
const B = require("../js/bhk.js");
const D = S.developper;

test("sigles : nom complet avec l'article qui convient", () => {
  assert.equal(D("Lenteur mesurée au BHK, qualité du BHK, le BHK."), "Lenteur mesurée à l'échelle d'évaluation rapide de l'écriture, qualité de l'échelle d'évaluation rapide de l'écriture, l'échelle d'évaluation rapide de l'écriture.");
  assert.equal(D("la MCRO et l'ESO, un PAP, une AESH, des TND"), "la mesure canadienne du rendement occupationnel et le profil d'engagement sensori-occupationnel, un plan d'accompagnement personnalisé, une accompagnante d'élève en situation de handicap, des troubles du neurodéveloppement");
  assert.equal(D("TDAH suivi au CMP."), "Trouble du déficit de l'attention avec ou sans hyperactivité suivi au centre médico-psychologique.");
});
test("sigles : nom déjà écrit, pas de répétition", () => {
  assert.equal(D("un trouble développemental de la coordination (TDC)"), "un trouble développemental de la coordination");
  assert.equal(D("DTVP-3 : test de développement de la perception visuelle :"), "Test de développement de la perception visuelle :");
  assert.equal(D("BHK (écriture), DCDQ-FE (coordination)."), "Échelle d'évaluation rapide de l'écriture, questionnaire sur le développement de la coordination.");
});
test("sigles : scores, unités, classes et abréviations courantes", () => {
  assert.equal(D("22 (DS −1,87, inférieur)"), "22 (déviation standard de −1,87, inférieur)");
  assert.equal(D("Sommeil : RAS"), "Sommeil : rien à signaler");
  assert.equal(D("scolarisée en CE2, puis en 6e ; 16e percentile"), "scolarisée en cours élémentaire deuxième année, puis en sixième ; 16e percentile");
  assert.equal(D("45 s, 1 min, 12 h avec le Dr Martin et Mme Petit"), "45 secondes, 1 minute, 12 heures avec le docteur Martin et Madame Petit");
});
test("sigles : texte développé inchangé, mots ordinaires intacts, sigles inconnus signalés", () => {
  const t = "Léa écrit au CE2 : EVA 4/10, NS 5, DS +0,2 ; MABC-3 et Man.O.S.";
  assert.equal(D(D(t)), D(t));
  assert.equal(D("Il est l'aîné, il s'habille seul le 5 mai."), "Il est l'aîné, il s'habille seul le 5 mai.");
  assert.deepEqual(S.restants("Suivi au XYZ par DUPONT, critère III", ["Dupont"]).map((x) => x.mot), ["XYZ"]);
});
test("sigles : aucun dans les documents d'un bilan", () => {
  const d = B.dossierVide();
  Object.assign(d, { prenom: "Léa", nom: "Martin", sexe: "F", naissance: "2018-03-15", passation: "2026-02-20", groupe: "CE2", tailleMm: "4", c2: "1", lignes: { 3: [1, 1, 1, 0, 0] }, vitesse: "110", douleurEva: "4", dispositif: "PAP" });
  B.TESTS.forEach((t) => { d.tests[t.id].fait = "oui"; d.tests[t.id].lignes.forEach((l) => { l.valeur = l.type === "ds" ? "-1.8" : l.type === "ns" ? "5" : "82"; }); });
  d.dcdq = { fait: "oui", reponses: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i + 1, "2"])) };
  d.tdc.fait = "oui";
  ["modeleDocument", "modeleBilanSynthese", "modeleSyntheseEcole", "modeleAnnexes"].forEach((f) => {
    const txt = [];
    (function voir(x) { if (Array.isArray(x)) x.forEach(voir); else if (x && typeof x === "object") Object.keys(x).forEach((k) => { if (["t", "texte", "alt"].includes(k) && typeof x[k] === "string") txt.push(x[k]); else if (["runs", "lignes", "cellules", "items"].includes(k)) voir(x[k]); }); })(B[f](d, B.reglagesParDefaut()).blocs);
    txt.forEach((t) => { assert.deepEqual(S.restants(t, ["Martin"]).map((x) => x.mot), [], f + " : " + t); assert.ok(!/\bDS\b|BHK|CE2|RAS|réév\./.test(t), f + " : " + t); });
  });
});
