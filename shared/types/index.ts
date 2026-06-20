// ===== Common =====
export interface ApiResponse<T = any> { success: boolean; data?: T; message?: string }
export interface Paginated<T> { data: T[]; total: number; page: number; pageSize: number; totalPages: number }

// ===== User =====
export interface User {
  id: string; email: string; name: string; avatar?: string; phone?: string
  createdAt: string; updatedAt: string
}
export interface LoginInput { email: string; password: string }
export interface RegisterInput { email: string; password: string; name: string; phone?: string }
export interface AuthResult { user: User; accessToken: string; refreshToken: string }

// ===== Plant =====
export interface Plant {
  id: string; userId: string; name: string; species: string; image: string
  status: 'healthy' | 'needs_care' | 'sick'
  health: 'excellent' | 'good' | 'fair' | 'poor' | 'warning'
  location: string; wateringFrequency: number
  lastWatered: string; nextWatering: string
  notes: string; description: string
  careLevel: 'easy' | 'medium' | 'hard'
  lightNeeds: 'low' | 'medium' | 'high'
  waterNeeds: 'low' | 'medium' | 'high'
  temperature?: { min: number; max: number }; humidity?: number
  careTips: string[]
  createdAt: string; updatedAt: string
}
export interface PlantCreate {
  name: string; species: string; image?: string; location?: string
  wateringFrequency?: number; notes?: string; description?: string
  careLevel?: string; lightNeeds?: string; waterNeeds?: string; careTips?: string[]
}

// ===== Care =====
export interface CareTask {
  id: string; plantId: string; plantName: string; planId?: string
  title: string; type: 'water'|'fertilize'|'prune'|'repot'|'other'
  description: string; dueDate: string
  completed: boolean; completedAt?: string
  priority: 'high'|'medium'|'low'; createdAt: string
}
export interface CarePlan {
  id: string; plantId: string; plantName: string
  title: string; description: string
  tasks: CareTask[]; progress: number
  createdAt: string; updatedAt: string
}
export interface CareRecord {
  id: string; plantId: string; plantName: string
  type: string; title: string; description: string
  completedAt: string; notes?: string; images?: string[]
}

// ===== AI =====
export interface ChatMessage {
  id: string; content: string; role: 'user'|'assistant'; timestamp: Date; model?: string
}
export interface RecognitionResult {
  plantName: string; species: string; confidence: number; careTips: string[]; image: string
}
export interface ImageGenerationResult {
  imageUrl: string; prompt: string; model: string; createdAt: Date
}

// ===== API Endpoints =====
export const API = {
  AUTH: { LOGIN:'/auth/login', REGISTER:'/auth/register', LOGOUT:'/auth/logout', REFRESH:'/auth/refresh', ME:'/auth/me' },
  PLANT: { LIST:'/plants', DETAIL:(id:string)=>`/plants/${id}`, CREATE:'/plants', UPDATE:(id:string)=>`/plants/${id}`, DELETE:(id:string)=>`/plants/${id}`, WATER:(id:string)=>`/plants/${id}/water`, HEALTH:(id:string)=>`/plants/${id}/health` },
  CARE: { PLANS:'/care/plans', PLAN_DETAIL:(id:string)=>`/care/plans/${id}`, GENERATE:'/care/plans/generate', TASKS:'/care/tasks', TASK_DETAIL:(id:string)=>`/care/tasks/${id}`, COMPLETE:(id:string)=>`/care/tasks/${id}/complete`, RECORDS:'/care/records' },
} as const
