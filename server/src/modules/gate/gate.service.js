import { GateTest } from './gateTest.model.js';
import { GateAttempt } from './gateAttempt.model.js';
import { GateScoringService } from './scoring.service.js';
import { ActivityService } from '../progress/activity.service.js';
import { BadRequestError, NotFoundError } from '../../middleware/error.js';

export class GateService {
  /**
   * List available published mock tests
   */
  static async getTests(query = {}) {
    const filter = { isPublished: true };
    if (query.subject) {
      const escaped = String(query.subject).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.subject = new RegExp(escaped, 'i');
    }

    return GateTest.find(filter)
      .select(
        'title description subject durationMinutes totalMarks totalQuestions createdAt updatedAt'
      )
      .sort({ createdAt: -1 })
      .lean();
  }

  /**
   * Fetch test by ID for taking an exam (omits correct options and explanations)
   */
  static async getTestForAttempt(testId) {
    const test = await GateTest.findOne({ _id: testId, isPublished: true })
      .select('-questions.correctOptions -questions.explanation')
      .lean();

    if (!test) {
      throw new NotFoundError('GATE test not found or not published');
    }

    return test;
  }

  /**
   * Submit student answers, evaluate score, and save attempt
   */
  static async submitAttempt({ testId, answers = [], timeTakenSeconds = 0, userId }) {
    if (!Array.isArray(answers)) {
      throw new BadRequestError('answers must be an array');
    }

    // 1. Fetch test with hidden answer keys and explanations
    const test = await GateTest.findOne({ _id: testId, isPublished: true })
      .select('+questions.correctOptions +questions.explanation')
      .lean();

    if (!test) {
      throw new NotFoundError('GATE test not found');
    }

    // 2. Evaluate using GateScoringService
    const evaluation = GateScoringService.evaluateAttempt(test.questions, answers);

    // 3. Persist attempt
    const attempt = await GateAttempt.create({
      userId,
      testId,
      answers: evaluation.evaluatedAnswers,
      score: evaluation.score,
      totalMarksAvailable: evaluation.totalMarksAvailable,
      totalQuestions: evaluation.totalQuestions,
      correctCount: evaluation.correctCount,
      incorrectCount: evaluation.incorrectCount,
      unattemptedCount: evaluation.unattemptedCount,
      accuracyRate: evaluation.accuracyRate,
      timeTakenSeconds,
      topicBreakdown: evaluation.topicBreakdown,
      weakTopics: evaluation.weakTopics,
      submittedAt: new Date(),
    });

    // 4. Record Activity Event for progress and dashboard sync
    try {
      await ActivityService.record({
        userId,
        module: 'gate',
        action: 'TEST_COMPLETED',
        payload: {
          testId: test._id.toString(),
          title: test.title,
          attemptId: attempt._id.toString(),
          score: evaluation.score,
          accuracyRate: evaluation.accuracyRate,
          questionsAttempted: evaluation.totalQuestions,
          weakTopics: evaluation.weakTopics,
        },
      });
    } catch {
      // Activity recording should not fail student submission
    }

    return attempt;
  }

  /**
   * Get an attempt by ID with questions and explanations
   */
  static async getAttemptById(attemptId, userId) {
    const attempt = await GateAttempt.findOne({ _id: attemptId, userId })
      .populate('testId', 'title subject durationMinutes totalMarks totalQuestions questions')
      .lean();

    if (!attempt) {
      throw new NotFoundError('GATE attempt not found');
    }

    // Include explanation from test questions for review (guard against deleted test)
    const fullTest = attempt.testId?._id
      ? await GateTest.findById(attempt.testId._id)
          .select('+questions.correctOptions +questions.explanation')
          .lean()
      : null;

    const questionsMap = new Map((fullTest?.questions || []).map(q => [q.questionId, q]));

    const reviewQuestions = attempt.answers.map(ans => {
      const original = questionsMap.get(ans.questionId) || {};
      return {
        ...ans,
        questionText: original.questionText,
        type: original.type,
        marks: original.marks,
        topic: original.topic,
        options: original.options,
        correctOptions: original.correctOptions,
        natRange: original.natRange,
        explanation: original.explanation,
      };
    });

    return {
      ...attempt,
      reviewQuestions,
    };
  }

  /**
   * Get recent attempts for user
   */
  static async getUserAttempts(userId) {
    return GateAttempt.find({ userId })
      .populate('testId', 'title subject durationMinutes totalMarks totalQuestions')
      .sort({ createdAt: -1 })
      .lean();
  }
}

export default GateService;
