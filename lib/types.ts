export type Role = "super_admin" | "admin" | "teacher" | "student";

export type TopicCard = {
  id: string;
  title: string;
  subject: string;
  grade: number;
  score?: number;
  xp?: number;
  lastStudied?: string;
};

export type StudentSnapshot = {
  id: string;
  name: string;
  score: number;
  xp: number;
  streak: number;
  badges: string[];
  strugglingTopic?: string;
};

export type TeacherSnapshot = {
  id: string;
  name: string;
  subject: string;
  classes: number;
  students: number;
  tokensUsed: number;
};

export type AdminSnapshot = {
  id: string;
  name: string;
  scope: string;
  teachersManaged: number;
  studentsManaged: number;
};

export type TenantSnapshot = {
  id: string;
  name: string;
  city: string;
  isActive: boolean;
  adminCount: number;
  teacherCount: number;
  studentCount: number;
};

export type LibraryItem = {
  id: string;
  topic: string;
  type: "explanation" | "image" | "video" | "quiz" | "usecase";
  summary: string;
  createdAt: string;
};

export type QuizQuestion = {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
};

export type ChatMessage = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
};

export type UsageSnapshot = {
  label: string;
  value: string;
  hint: string;
};
