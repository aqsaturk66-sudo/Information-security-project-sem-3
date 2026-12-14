import {
  AssessmentCategory,
  AssessmentDifficulty,
  AssessmentQuestion,
} from './assessmentData.ts';

export type CategoryFilter = 'All' | AssessmentCategory;
export type DifficultyFilter = 'All' | AssessmentDifficulty;

export interface AnswerEvaluation {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  correctIndex: number;
}

export interface CategoryBreakdown {
  category: AssessmentCategory;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface AssessmentSummary {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  accuracyPercent: number;
  proficiencyTier: 'Expert Defender' | 'Proficient Analyst' | 'Developing Vigilance' | 'High Exposure Risk';
  categoryBreakdown: CategoryBreakdown[];
}

export function filterAssessmentQuestions(
  questions: AssessmentQuestion[],
  category: CategoryFilter,
  difficulty: DifficultyFilter
): AssessmentQuestion[] {
  return questions.filter((q) => {
    const matchesCategory = category === 'All' || q.category === category;
    const matchesDifficulty = difficulty === 'All' || q.difficulty === difficulty;
    return matchesCategory && matchesDifficulty;
  });
}

export function evaluateAssessmentAnswer(
  question: AssessmentQuestion,
  selectedIndex: number
): AnswerEvaluation {
  return {
    questionId: question.id,
    selectedIndex,
    isCorrect: selectedIndex === question.correctIndex,
    correctIndex: question.correctIndex,
  };
}

export function calculateAssessmentSummary(
  questions: AssessmentQuestion[],
  answers: Record<string, number>
): AssessmentSummary {
  const totalQuestions = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  const byCategory = new Map<AssessmentCategory, { total: number; correct: number }>();

  for (const q of questions) {
    const bucket = byCategory.get(q.category) || { total: 0, correct: 0 };
    bucket.total += 1;

    const selected = answers[q.id];
    if (typeof selected === 'number') {
      answeredCount += 1;
      if (selected === q.correctIndex) {
        correctCount += 1;
        bucket.correct += 1;
      }
    }

    byCategory.set(q.category, bucket);
  }

  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  let proficiencyTier: AssessmentSummary['proficiencyTier'];
  if (accuracyPercent >= 85) {
    proficiencyTier = 'Expert Defender';
  } else if (accuracyPercent >= 65) {
    proficiencyTier = 'Proficient Analyst';
  } else if (accuracyPercent >= 45) {
    proficiencyTier = 'Developing Vigilance';
  } else {
    proficiencyTier = 'High Exposure Risk';
  }

  const categoryBreakdown: CategoryBreakdown[] = Array.from(byCategory.entries()).map(
    ([category, counts]) => ({
      category,
      total: counts.total,
      correct: counts.correct,
      accuracyPercent: counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
    })
  );

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    accuracyPercent,
    proficiencyTier,
    categoryBreakdown,
  };
}
