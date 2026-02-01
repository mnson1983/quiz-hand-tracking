
import { QuizData, Question, QuizMeta } from '../types';

/**
 * Thuật toán Fisher-Yates để xáo trộn mảng
 */
const shuffleArray = <T>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

/**
 * Xáo trộn toàn bộ dữ liệu quiz: xáo trộn thứ tự câu hỏi và xáo trộn vị trí A, B, C, D trong mỗi câu
 */
export const randomizeQuizData = (data: QuizData): QuizData => {
  // 1. Xáo trộn thứ tự các câu hỏi
  const shuffledQuestions = shuffleArray(data.questions).map((q) => {
    // 2. Lấy nội dung của đáp án đúng hiện tại
    const correctAnswerText = q.options[q.answer as keyof typeof q.options];
    
    // 3. Lấy danh sách các giá trị đáp án (texts)
    const optionTexts = Object.values(q.options);
    
    // 4. Xáo trộn danh sách các giá trị này
    const shuffledTexts = shuffleArray(optionTexts);
    
    // 5. Tạo object options mới với vị trí ngẫu nhiên
    const newOptions = {
      A: shuffledTexts[0],
      B: shuffledTexts[1],
      C: shuffledTexts[2],
      D: shuffledTexts[3],
    };
    
    // 6. Tìm lại xem đáp án đúng hiện đang nằm ở key nào (A, B, C, hoặc D)
    const newAnswerKey = (Object.keys(newOptions) as Array<keyof typeof newOptions>)
      .find(key => newOptions[key] === correctAnswerText) || "A";

    return {
      ...q,
      options: newOptions,
      answer: newAnswerKey
    };
  });

  return {
    ...data,
    questions: shuffledQuestions
  };
};

export const parseQuizFile = (content: string): QuizData => {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const meta: QuizMeta = {
    subject: '',
    grade: '',
    skill: ''
  };
  
  const questions: Question[] = [];
  let currentQuestion: Partial<Question> | null = null;

  lines.forEach(line => {
    if (line.startsWith('SUBJECT:')) meta.subject = line.replace('SUBJECT:', '').trim();
    if (line.startsWith('GRADE:')) meta.grade = line.replace('GRADE:', '').trim();
    if (line.startsWith('SKILL:')) meta.skill = line.replace('SKILL:', '').trim();

    if (line.startsWith('QUESTION:')) {
      if (currentQuestion && currentQuestion.text) {
        questions.push(currentQuestion as Question);
      }
      currentQuestion = {
        text: line.replace('QUESTION:', '').trim(),
        options: { A: '', B: '', C: '', D: '' }
      };
    }

    if (currentQuestion) {
      if (line.startsWith('A:')) currentQuestion.options!.A = line.replace('A:', '').trim();
      if (line.startsWith('B:')) currentQuestion.options!.B = line.replace('B:', '').trim();
      if (line.startsWith('C:')) currentQuestion.options!.C = line.replace('C:', '').trim();
      if (line.startsWith('D:')) currentQuestion.options!.D = line.replace('D:', '').trim();
      if (line.startsWith('ANSWER:')) currentQuestion.answer = line.replace('ANSWER:', '').trim();
    }
  });

  if (currentQuestion && currentQuestion.text) {
    questions.push(currentQuestion as Question);
  }

  return { meta, questions };
};
