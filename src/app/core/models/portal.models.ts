export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  targetClassCode?: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  expiresInMs: number;
  user: User;
}

export interface HeroBanner {
  id: number;
  badgeText: string;
  headline: string;
  highlightPill: string;
  subtitle: string;
  priceLabel?: string;
  ctaLabel: string;
  ctaLink: string;
  themeVariant: 'lavender' | 'sky' | 'amber';
  displayOrder: number;
}

export interface ClassLevel {
  id: number;
  code: string;
  label: string;
  romanLabel: string;
  gradeGroup: string;
  tagline: string;
  accentColor: string;
  displayOrder: number;
  chapterCount: number;
  noteCount: number;
  videoCount: number;
  mcqCount: number;
}

export interface ChapterSummary {
  id: number;
  classCode: string;
  classLabel: string;
  slug: string;
  title: string;
  summary: string;
  chapterNumber: number;
  boardTag: string;
  featured: boolean;
  noteCount: number;
  videoCount: number;
  mcqCount: number;
}

export interface StudyNoteSummary {
  id: number;
  chapterId: number;
  chapterSlug: string;
  chapterTitle: string;
  classCode: string;
  classLabel: string;
  title: string;
  slug: string;
  summary: string;
  readTimeMinutes: number;
  viewCount: number;
  updatedAt: string;
}

export interface StudyNoteDetail extends StudyNoteSummary {
  contentMd: string;
  formulaSheetMd?: string;
  pdfUrl?: string;
}

export interface VideoLesson {
  id: number;
  chapterId: number;
  chapterSlug: string;
  chapterTitle: string;
  classCode: string;
  classLabel: string;
  title: string;
  description: string;
  instructorName: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationMinutes: number;
  sample: boolean;
  viewCount: number;
}

export interface McqQuestion {
  id: number;
  chapterId: number;
  chapterTitle: string;
  classCode: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
}

export interface McqAdmin extends McqQuestion {
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface QuizSubmissionRequest {
  chapterId: number;
  answers: { questionId: number; selectedOption: string | null }[];
  timeSpentSeconds: number;
}

export interface QuestionReview {
  questionId: number;
  questionText: string;
  selectedOption?: string;
  correctOption: string;
  correct: boolean;
  explanation: string;
}

export interface QuizResult {
  attemptId?: number;
  chapterId: number;
  chapterTitle: string;
  classCode: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  timeSpentSeconds: number;
  savedToAccount: boolean;
  reviews: QuestionReview[];
}

export interface QuizAttemptHistory {
  id: number;
  chapterId: number;
  chapterTitle: string;
  classCode: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  timeSpentSeconds: number;
  submittedAt: string;
}

export interface Bookmark {
  id: number;
  itemType: 'NOTE' | 'VIDEO';
  itemId: number;
  itemTitle: string;
  itemSubtitle?: string;
  itemLink: string;
  createdAt: string;
}

export interface DashboardData {
  totalAttempts: number;
  averageAccuracy: number;
  bookmarkCount: number;
  recentAttempts: QuizAttemptHistory[];
  bookmarks: Bookmark[];
}

export interface Inquiry {
  id: number;
  studentName: string;
  phone: string;
  classCode: string;
  message?: string;
  status: string;
  createdAt: string;
}

export interface SearchResults {
  query: string;
  chapters: ChapterSummary[];
  notes: StudyNoteSummary[];
  videos: VideoLesson[];
}

export interface AdminStats {
  totalStudents: number;
  totalChapters: number;
  totalNotes: number;
  totalMcqs: number;
  totalVideos: number;
  totalAttempts: number;
  openInquiries: number;
}
