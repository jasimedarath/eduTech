"use client";

import { DBSchema, IDBPDatabase, openDB } from "idb";
import { ChatMessage, QuizQuestion, TopicCard } from "@/lib/types";

type ProgressRecord = { topicId: string; score: number; xp: number; updatedAt: string };

interface EquipAIDB extends DBSchema {
  chat_messages: {
    key: string;
    value: { studentId: string; messages: ChatMessage[] };
  };
  topics: {
    key: string;
    value: { classId: string; topics: TopicCard[] };
  };
  progress: {
    key: string;
    value: { studentId: string; records: ProgressRecord[] };
  };
  quizzes: {
    key: string;
    value: { topicId: string; questions: QuizQuestion[] };
  };
}

let dbPromise: Promise<IDBPDatabase<EquipAIDB>> | null = null;

function getDb() {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  if (!dbPromise) {
    dbPromise = openDB<EquipAIDB>("equipai-offline", 1, {
      upgrade(db) {
        db.createObjectStore("chat_messages");
        db.createObjectStore("topics");
        db.createObjectStore("progress");
        db.createObjectStore("quizzes");
      },
    });
  }

  return dbPromise;
}

export async function cacheChatMessages(studentId: string, messages: ChatMessage[]) {
  const db = await getDb();
  return db.put("chat_messages", { studentId, messages: messages.slice(-20) }, studentId);
}

export async function getChatMessages(studentId: string) {
  const db = await getDb();
  return (await db.get("chat_messages", studentId))?.messages ?? [];
}

export async function cacheTopics(classId: string, topics: TopicCard[]) {
  const db = await getDb();
  return db.put("topics", { classId, topics }, classId);
}

export async function getTopics(classId: string) {
  const db = await getDb();
  return (await db.get("topics", classId))?.topics ?? [];
}

export async function cacheProgress(studentId: string, records: ProgressRecord[]) {
  const db = await getDb();
  return db.put("progress", { studentId, records }, studentId);
}

export async function getProgress(studentId: string) {
  const db = await getDb();
  return (await db.get("progress", studentId))?.records ?? [];
}

export async function cacheQuiz(topicId: string, questions: QuizQuestion[]) {
  const db = await getDb();
  return db.put("quizzes", { topicId, questions: questions.slice(0, 10) }, topicId);
}

export async function getQuiz(topicId: string) {
  const db = await getDb();
  return (await db.get("quizzes", topicId))?.questions ?? [];
}
