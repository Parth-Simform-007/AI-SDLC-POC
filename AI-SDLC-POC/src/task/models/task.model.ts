export interface Task {
  id: string;
  title: string;
  description?: string;
  aiGeneratedDescription: string;
  priority: 'Low' | 'Medium' | 'High';
  estimatedHours: number;
  tags: string[];
  createdAt: string;
}
