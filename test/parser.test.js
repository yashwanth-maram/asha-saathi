// Acceptance tests from the Round 1 prompt. Run: npm test
const test = require('node:test');
const assert = require('node:assert');
const P = require('../public/parser.js');
const { extract } = require('../server.js');

const B = [
  { id: 'b1', name: 'Lakshmi', aliases: ['Laxmi', 'లక్ష్మి', 'लक्ष्मी'] },
  { id: 'b2', name: 'Sunitha', aliases: ['Sunita', 'సునీత'] },
  { id: 'b3', name: 'Renuka', aliases: ['రేణుక'] },
  { id: 'b4', name: 'Fatima', aliases: ['ఫాతిమా', 'फातिमा'] },
  { id: 'b5', name: 'Kavitha', aliases: ['Kavita', 'కవిత'], default_visit_type: 'newborn' },
];
const opts = { beneficiaries: B, today: '2026-11-28' }; // a Saturday

test('Lakshmi example: correct record + high-BP danger', () => {
  const { record: r } = P.parseVisit('Lakshmi, seven months pregnant, BP 140 by 90, swelling in feet, iron tablets finished, next visit Monday', opts);
  assert.equal(r.beneficiary_id, 'b1');
  assert.equal(r.visit_type, 'ANC');
  assert.equal(r.pregnancy_month, 7);
  assert.equal(r.bp_systolic, 140);
  assert.equal(r.bp_diastolic, 90);
  assert.deepEqual(r.symptoms, ['swelling']);
  assert.deepEqual(r.medicines_needed, ['iron (IFA) tablets']);
  assert.equal(r.next_visit_date, '2026-11-30');
  assert.deepEqual(P.dangerSigns(r).map((d) => d.code), ['high_bp_pregnancy']);
});

test('Telugu script note fills the right fields', () => {
  const { record: r } = P.parseVisit('లక్ష్మి ఏడు నెలల గర్భిణి బీపీ 140 బై 90 కాళ్ళ వాపు ఐరన్ మాత్రలు అయిపోయాయి సోమవారం', opts);
  assert.equal(r.beneficiary_name, 'Lakshmi');
  assert.equal(r.pregnancy_month, 7);
  assert.equal(r.bp_systolic, 140);
  assert.deepEqual(r.symptoms, ['swelling']);
  assert.deepEqual(r.medicines_needed, ['iron (IFA) tablets']);
});

test('Mixed Telugu-English (Latin script) note', () => {
  const { record: r } = P.parseVisit('Lakshmi ki BP 140 by 90 undi, feet swelling, 7 nela', opts);
  assert.equal(r.bp_systolic, 140);
  assert.equal(r.pregnancy_month, 7);
  assert.equal(r.visit_type, 'ANC');
});

test('Hindi-English fever note: days, Fahrenheit conversion, danger', () => {
  const { record: r } = P.parseVisit('Fatima ko 4 din se bukhar hai, 102 degree, paracetamol diya, kal phir aana', opts);
  assert.equal(r.beneficiary_id, 'b4');
  assert.equal(r.visit_type, 'fever');
  assert.equal(r.fever_days, 4);
  assert.equal(r.temperature_c, 38.9);
  assert.deepEqual(r.medicines_given, ['paracetamol']);
  assert.equal(r.next_visit_date, '2026-11-29');
  assert.ok(P.dangerSigns(r).some((d) => d.code === 'long_fever'));
});

test('Newborn low weight + not feeding', () => {
  const { record: r } = P.parseVisit('Kavitha baby weight 2.2 kg, not feeding properly', opts);
  assert.equal(r.visit_type, 'newborn');
  assert.equal(r.weight_kg, 2.2);
  const codes = P.dangerSigns(r).map((d) => d.code);
  assert.ok(codes.includes('low_birth_weight'));
  assert.ok(codes.includes('symptom_not feeding'));
});

test('Missing fields stay null (never invented)', () => {
  const { record: r } = P.parseVisit('Sunitha after delivery, calcium tablets given', opts);
  assert.equal(r.visit_type, 'PNC');
  assert.equal(r.bp_systolic, null);
  assert.equal(r.weight_kg, null);
  assert.equal(r.next_visit_date, null);
});

test('"change BP to 130 by 85" updates only BP', () => {
  const base = P.parseVisit('Lakshmi, seven months pregnant, BP 140 by 90, swelling in feet, iron tablets finished, next visit Monday', opts).record;
  const { record, changed } = P.applyCorrection(base, 'change BP to 130 by 85', opts);
  assert.deepEqual(changed.sort(), ['bp_diastolic', 'bp_systolic']);
  assert.equal(record.bp_systolic, 130);
  assert.equal(record.bp_diastolic, 85);
  assert.equal(record.pregnancy_month, 7);
  assert.deepEqual(record.medicines_needed, base.medicines_needed);
});

test('"BP 410 by 90" is flagged as implausible (confirmation question)', () => {
  const { record: r } = P.parseVisit('Renuka 5 months pregnant, BP 410 by 90', opts);
  assert.deepEqual(P.implausible(r).map((x) => x.field), ['bp_systolic']);
});

test('Fuzzy name matching (edit distance <= 2)', () => {
  assert.equal(P.matchBeneficiary('Laksmi BP 120 by 80', B).matches[0].id, 'b1');
  assert.equal(P.matchBeneficiary('Sunita', B).matches[0].id, 'b2');
  assert.equal(P.matchBeneficiary('Ramesh', B).matches.length, 0);
});

test('Voice commands: yes / summary', () => {
  assert.ok(P.isYes('correct'));
  assert.ok(P.isYes('సరే'));
  assert.ok(P.isYes('haan sahi hai'));
  assert.ok(!P.isYes('change BP to 130 by 85'));
  assert.ok(P.isSummary("today's summary"));
  assert.ok(P.isSummary('ఈ రోజు సారాంశం'));
});

test('Server /api/extract works with no API key (rule engine)', async () => {
  const res = await extract({ transcript: 'Lakshmi 7 months pregnant BP 150 by 100', beneficiaries: B, today: '2026-11-28' });
  assert.equal(res.engine, 'rules');
  assert.equal(res.record.bp_systolic, 150);
});
