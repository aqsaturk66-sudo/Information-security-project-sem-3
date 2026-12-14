import test from 'node:test';
import assert from 'node:assert/strict';
import { ASSESSMENT_QUESTIONS } from './assessmentData.ts';
import {
  filterAssessmentQuestions,
  evaluateAssessmentAnswer,
  calculateAssessmentSummary,
} from './assessmentLogic.ts';

test('ASSESSMENT_QUESTIONS covers all 3 categories and 3 difficulty levels', () => {
  const categories = new Set(ASSESSMENT_QUESTIONS.map((q) => q.category));
  const difficulties = new Set(ASSESSMENT_QUESTIONS.map((q) => q.difficulty));
  assert.equal(categories.size, 3);
  assert.equal(difficulties.size, 3);
  assert.ok(ASSESSMENT_QUESTIONS.length >= 18);
});

test('filterAssessmentQuestions narrows by category and difficulty accurately', () => {
  const all = filterAssessmentQuestions(ASSESSMENT_QUESTIONS, 'All', 'All');
  assert.equal(all.length, ASSESSMENT_QUESTIONS.length);

  const urlAdvanced = filterAssessmentQuestions(
    ASSESSMENT_QUESTIONS,
    'Fake URL Identification',
    'Advanced'
  );
  assert.ok(urlAdvanced.length >= 2);
  for (const q of urlAdvanced) {
    assert.equal(q.category, 'Fake URL Identification');
    assert.equal(q.difficulty, 'Advanced');
  }
});

test('evaluateAssessmentAnswer marks correct and incorrect selections properly', () => {
  const sample = ASSESSMENT_QUESTIONS[0];
  const right = evaluateAssessmentAnswer(sample, sample.correctIndex);
  assert.equal(right.isCorrect, true);
  assert.equal(right.correctIndex, sample.correctIndex);

  const wrongIdx = (sample.correctIndex + 1) % sample.options.length;
  const wrong = evaluateAssessmentAnswer(sample, wrongIdx);
  assert.equal(wrong.isCorrect, false);
});

test('calculateAssessmentSummary computes accuracy, proficiency tier, and category breakdown', () => {
  const subset = ASSESSMENT_QUESTIONS.slice(0, 6);
  const perfectAnswers: Record<string, number> = {};
  for (const q of subset) {
    perfectAnswers[q.id] = q.correctIndex;
  }

  const perfectSummary = calculateAssessmentSummary(subset, perfectAnswers);
  assert.equal(perfectSummary.totalQuestions, 6);
  assert.equal(perfectSummary.answeredCount, 6);
  assert.equal(perfectSummary.correctCount, 6);
  assert.equal(perfectSummary.accuracyPercent, 100);
  assert.equal(perfectSummary.proficiencyTier, 'Expert Defender');

  const partialAnswers: Record<string, number> = {
    [subset[0].id]: subset[0].correctIndex,
    [subset[1].id]: (subset[1].correctIndex + 1) % subset[1].options.length,
  };
  const lowSummary = calculateAssessmentSummary(subset, partialAnswers);
  assert.equal(lowSummary.answeredCount, 2);
  assert.equal(lowSummary.correctCount, 1);
  assert.equal(lowSummary.accuracyPercent, 17);
  assert.equal(lowSummary.proficiencyTier, 'High Exposure Risk');
});
