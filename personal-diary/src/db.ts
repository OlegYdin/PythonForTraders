import Dexie, { Table } from 'dexie';

export interface Note {
  id?: number;
  title: string;
  content: string;
  tags: string[];
  goalId?: number;
  media: MediaItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'audio';
  blob: Blob;
  fileName: string;
}

export interface Goal {
  id?: number;
  title: string;
  description: string;
  deadline?: Date;
  progress: number;
  dailyLogs: DailyLog[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyLog {
  date: string;
  log: string;
}

class DiaryDatabase extends Dexie {
  notes!: Table<Note>;
  goals!: Table<Goal>;

  constructor() {
    super('DiaryDatabase');
    
    this.version(1).stores({
      notes: '++id, createdAt, updatedAt, *tags, goalId',
      goals: '++id, createdAt, updatedAt'
    });
  }
}

export const db = new DiaryDatabase();
