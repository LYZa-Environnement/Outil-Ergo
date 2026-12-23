// Orthographe : liste de mots réduite, découpage, propositions et corrections.
const test = require("node:test");
const assert = require("node:assert/strict");
const O = require("../js/ortho.js");
const MOTS = ["a", "besoin", "bouton*", "boutons", "difficile*", "difficulté*", "elle*", "habillage*", "le*", "lent*", "lente", "lentement*", "les", "matin*", "pour*", "écrit", "écriture*"];
function compact(l) { let p = ""; return l.map((x) => { const w = x.replace("*", ""); let k = 0; while (k < Math.min(w.length, p.length) && w[k] === p[k]) k++; p = w; return k.toString(36) + x.slice(k); }).join(" "); }
const d = O.lireDico(compact(MOTS));

test("orthographe : dictionnaire compact relu, termes du métier connus", () => {
  assert.ok(d.mots.has("lentement") && d.mots.has("difficulté") && d.mots.has("graphomotricité"));
  assert.ok(d.base.has("lent") && !d.base.has("lente"));
});
test("orthographe : mots inconnus et répétés ; sigles, noms propres et crochets écartés", () => {
  const l = O.verifier(d, "Elle écrit lentemment le le matin. Elle a besoin, BHK, Man.O.S, Coutances [mots inconus]. L'habilage", ["Coutances"]);
  assert.deepEqual(l.map((x) => x.type + ":" + x.mot), ["mot:lentemment", "repetition:le", "mot:habilage"]);
  assert.equal(O.verifier(d, "Elle écrit lentemment", ["Lentemment"]).length, 0);
});
test("orthographe : propositions les plus proches d'abord", () => {
  assert.equal(O.suggestions(d, "lentemment")[0], "lentement");
  assert.equal(O.suggestions(d, "ecriture")[0], "écriture");
  assert.equal(O.suggestions(d, "Dificulté")[0], "Difficulté");
  assert.equal(O.suggestions(d, "lematin")[0], "le matin");
});
test("orthographe : remplacement de mots entiers, majuscule gardée", () => {
  assert.equal(O.remplacer("Lentte le matin, lentte, lenttement", "Lentte", "Lente"), "Lente le matin, lente, lenttement");
  assert.equal(O.remplacer("l'habilage", "habilage", "habillage"), "l'habillage");
  assert.equal(O.dedoubler("elle écrit le le matin", "le"), "elle écrit le matin");
});
