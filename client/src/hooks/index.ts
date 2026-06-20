import { useCallback } from 'react';
import { useStore } from '../store';

export function useAuth() {
  const { user, isAuth, loading, login, register, logout, checkAuth, updateProfile } = useStore() as any;
  return { user, isAuth, loading, login: useCallback(login, []), register: useCallback(register, []), logout: useCallback(logout, []), checkAuth: useCallback(checkAuth, []), updateProfile };
}

export function usePlant() {
  const { plants, currentPlant, loading, fetchPlants, fetchPlantById, addPlant, updatePlant, deletePlant, waterPlant, updatePlantHealth, setCurrentPlant } = useStore() as any;
  return {
    plants, currentPlant, loading,
    fetchPlants: useCallback(fetchPlants, []),
    fetchPlantById: useCallback(fetchPlantById, []),
    addPlant: useCallback(addPlant, []),
    updatePlant: useCallback(updatePlant, []),
    deletePlant: useCallback(deletePlant, []),
    waterPlant: useCallback(waterPlant, []),
    updatePlantHealth: useCallback(updatePlantHealth, []),
    setCurrentPlant,
    healthyPlants: plants?.filter((p: any) => p.status === 'healthy') || [],
    needsCarePlants: plants?.filter((p: any) => p.status === 'needs_care' || p.status === 'sick') || [],
  };
}

export function useCare() {
  const { plans, tasks, records, loading, fetchAll, addTask, completeTask, deleteTask, generatePlan, todayTasks, overdueTasks } = useStore() as any;
  return {
    plans, tasks, records, loading,
    fetchAll: useCallback(fetchAll, []),
    addTask: useCallback(addTask, []),
    completeTask: useCallback(completeTask, []),
    deleteTask: useCallback(deleteTask, []),
    generatePlan: useCallback(generatePlan, []),
    todayTasks: useCallback(todayTasks, []),
    overdueTasks: useCallback(overdueTasks, []),
  };
}

export function useAI() {
  const { messages, loading, recognition, generations, sendMessage, recognizePlant, clearChat, clearRecognition, getModels } = useStore() as any;
  return {
    messages, loading, recognition, generations,
    sendMessage: useCallback(sendMessage, []),
    recognizePlant: useCallback(recognizePlant, []),
    clearChat: useCallback(clearChat, []),
    clearRecognition: useCallback(clearRecognition, []),
    getModels: useCallback(getModels, []),
  };
}
