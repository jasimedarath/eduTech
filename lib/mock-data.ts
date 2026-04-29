import {
  AdminSnapshot,
  LibraryItem,
  StudentSnapshot,
  TeacherSnapshot,
  TenantSnapshot,
  TopicCard,
  UsageSnapshot,
} from "@/lib/types";

export const topicCards: TopicCard[] = [
  { id: "t1", title: "Photosynthesis", subject: "Science", grade: 7, score: 82, xp: 340, lastStudied: "Today" },
  { id: "t2", title: "Fractions", subject: "Maths", grade: 6, score: 46, xp: 210, lastStudied: "Yesterday" },
  { id: "t3", title: "Water Cycle", subject: "Science", grade: 6, score: 74, xp: 280, lastStudied: "2 days ago" },
  { id: "t4", title: "Mughal Empire", subject: "Social Science", grade: 8, score: 69, xp: 240, lastStudied: "3 days ago" },
];

export const students: StudentSnapshot[] = [
  { id: "s1", name: "Aarav Sharma", score: 88, xp: 920, streak: 7, badges: ["Quiz Master", "7-Day Streak"] },
  { id: "s2", name: "Diya Nair", score: 41, xp: 510, streak: 2, badges: ["First Chat"], strugglingTopic: "Fractions" },
  { id: "s3", name: "Reyansh Patel", score: 38, xp: 450, streak: 1, badges: ["First Chat"], strugglingTopic: "Fractions" },
  { id: "s4", name: "Anaya Singh", score: 43, xp: 490, streak: 4, badges: ["Quiz Master"], strugglingTopic: "Fractions" },
];

export const teachers: TeacherSnapshot[] = [
  { id: "tch1", name: "Meera Iyer", subject: "Science", classes: 3, students: 86, tokensUsed: 18200 },
  { id: "tch2", name: "Arjun Das", subject: "Maths", classes: 2, students: 58, tokensUsed: 13640 },
  { id: "tch3", name: "Fatima Khan", subject: "Social Science", classes: 4, students: 112, tokensUsed: 15450 },
];

export const admins: AdminSnapshot[] = [
  { id: "adm1", name: "School Ops Admin", scope: "Greenfield Public School", teachersManaged: 18, studentsManaged: 642 },
  { id: "adm2", name: "District Program Admin", scope: "North Zone Institute Cluster", teachersManaged: 42, studentsManaged: 1840 },
];

export const tenants: TenantSnapshot[] = [
  { id: "ten1", name: "Greenfield Public School", city: "Chennai", isActive: true, adminCount: 2, teacherCount: 18, studentCount: 642 },
  { id: "ten2", name: "North Zone Institute Cluster", city: "Bengaluru", isActive: true, adminCount: 3, teacherCount: 42, studentCount: 1840 },
];

export const libraryItems: LibraryItem[] = [
  { id: "l1", topic: "Photosynthesis", type: "explanation", summary: "Short textbook-style explanation with a garden example.", createdAt: "2h ago" },
  { id: "l2", topic: "Fractions", type: "quiz", summary: "5-question practice set with pizza and cricket score examples.", createdAt: "5h ago" },
  { id: "l3", topic: "Water Cycle", type: "image", summary: "Colorful labeled infographic for projection and sharing.", createdAt: "Yesterday" },
];

export const heatmap = [
  { topic: "Fractions", studentsBelow40: 3, trend: "Needs support" },
  { topic: "Photosynthesis", studentsBelow40: 1, trend: "Healthy" },
  { topic: "Integers", studentsBelow40: 2, trend: "Watch" },
  { topic: "Climate", studentsBelow40: 1, trend: "Healthy" },
];

export const adminUsageStats: UsageSnapshot[] = [
  { label: "Monthly AI requests", value: "12,480", hint: "Across teachers and students" },
  { label: "Estimated token usage", value: "1.84M", hint: "Anthropic input + output tokens" },
  { label: "Estimated AI cost", value: "$96", hint: "This month across all providers" },
];

export const superAdminStats: UsageSnapshot[] = [
  { label: "Active schools", value: "24", hint: "School and institute tenants" },
  { label: "Admins on platform", value: "18", hint: "1 super admin + school admins" },
  { label: "Platform AI requests", value: "84,120", hint: "Past 30 days" },
];
