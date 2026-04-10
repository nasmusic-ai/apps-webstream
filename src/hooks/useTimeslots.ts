import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Timeslot } from '@/types';

interface UseTimeslotsReturn {
  timeslots: Timeslot[];
  currentTimeslot: Timeslot | null;
  upcomingTimeslots: Timeslot[];
  isLoading: boolean;
  error: string | null;
  createTimeslot: (data: Partial<Timeslot>) => Promise<void>;
  updateTimeslot: (id: string, data: Partial<Timeslot>) => Promise<void>;
  deleteTimeslot: (id: string) => Promise<void>;
  getTimeslotsForDate: (date: Date) => Timeslot[];
  getTimeslotsForWeek: (startDate: Date) => Timeslot[];
  refresh: () => Promise<void>;
}

const STORAGE_KEY = 'we_radio_timeslots';

// Helper to parse dates from stored JSON
const parseTimeslot = (slot: any): Timeslot => ({
  ...slot,
  startTime: new Date(slot.startTime),
  endTime: new Date(slot.endTime),
});

// Mock data
const defaultTimeslots: Timeslot[] = [
  {
    id: 'slot-001',
    title: 'Morning Vibes',
    description: 'Start your day with fresh beats',
    djId: 'dj-001',
    djName: 'DJ Sunrise',
    mode: 'audio',
    startTime: new Date(new Date().setHours(6, 0, 0, 0)),
    endTime: new Date(new Date().setHours(10, 0, 0, 0)),
    recurring: 'daily',
    status: 'offline',
    isLive: false,
    tags: ['morning', 'chill', 'electronic'],
  },
  {
    id: 'slot-002',
    title: 'Midday Mix',
    description: 'High energy hits for your lunch break',
    djId: 'dj-002',
    djName: 'DJ Pulse',
    mode: 'video',
    startTime: new Date(new Date().setHours(12, 0, 0, 0)),
    endTime: new Date(new Date().setHours(14, 0, 0, 0)),
    recurring: 'weekly',
    recurringDays: [1, 2, 3, 4, 5],
    status: 'scheduled',
    isLive: false,
    tags: ['hits', 'pop', 'energy'],
  },
  {
    id: 'slot-003',
    title: 'Friday Night Live',
    description: 'Live DJ set with video stream',
    djId: 'dj-003',
    djName: 'DJ Nightfall',
    mode: 'video',
    startTime: new Date(new Date().setHours(20, 0, 0, 0)),
    endTime: new Date(new Date().setHours(23, 0, 0, 0)),
    recurring: 'weekly',
    recurringDays: [5],
    status: 'live',
    isLive: true,
    tags: ['live', 'electronic', 'house'],
  },
  {
    id: 'slot-004',
    title: 'Weekend Wind Down',
    description: 'Relaxing tunes for the weekend',
    djId: 'dj-004',
    djName: 'DJ Chill',
    mode: 'audio',
    startTime: new Date(new Date().setHours(18, 0, 0, 0)),
    endTime: new Date(new Date().setHours(22, 0, 0, 0)),
    recurring: 'weekly',
    recurringDays: [0, 6],
    status: 'scheduled',
    isLive: false,
    tags: ['chill', 'lofi', 'relax'],
  },
];

export function useTimeslots(): UseTimeslotsReturn {
  const [timeslots, setTimeslots] = useState<Timeslot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch timeslots
  const fetchTimeslots = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as any[];
        setTimeslots(parsed.map(parseTimeslot));
      } else {
        setTimeslots(defaultTimeslots);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTimeslots));
      }
    } catch (err) {
      setError('Failed to load timeslots');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading && timeslots.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(timeslots));
    }
  }, [timeslots, isLoading]);

  // Initial fetch
  useEffect(() => {
    fetchTimeslots();
  }, [fetchTimeslots]);

  // Get current timeslot
  const currentTimeslot = useMemo(() => {
    const now = new Date();
    return timeslots.find((slot) => {
      const start = new Date(slot.startTime);
      const end = new Date(slot.endTime);
      return now >= start && now <= end && slot.isLive;
    }) || null;
  }, [timeslots]);

  // Get upcoming timeslots
  const upcomingTimeslots = useMemo(() => {
    const now = new Date();
    return timeslots
      .filter((slot) => new Date(slot.startTime) > now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, 5);
  }, [timeslots]);

  // Create timeslot
  const createTimeslot = useCallback(async (data: Partial<Timeslot>) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));
      const newTimeslot: Timeslot = {
        id: `slot-${Date.now()}`,
        title: data.title || 'Untitled Show',
        description: data.description,
        djId: data.djId || 'dj-unknown',
        djName: data.djName || 'Unknown DJ',
        mode: data.mode || 'audio',
        startTime: data.startTime || new Date(),
        endTime: data.endTime || new Date(),
        recurring: data.recurring || 'none',
        status: 'scheduled',
        isLive: false,
        tags: data.tags || [],
      };
      setTimeslots((prev) => [...prev, newTimeslot]);
    } catch (err) {
      throw new Error('Failed to create timeslot');
    }
  }, []);

  // Update timeslot
  const updateTimeslot = useCallback(async (id: string, data: Partial<Timeslot>) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));
      setTimeslots((prev) =>
        prev.map((slot) =>
          slot.id === id ? { ...slot, ...data } : slot
        )
      );
    } catch (err) {
      throw new Error('Failed to update timeslot');
    }
  }, []);

  // Delete timeslot
  const deleteTimeslot = useCallback(async (id: string) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));
      setTimeslots((prev) => prev.filter((slot) => slot.id !== id));
    } catch (err) {
      throw new Error('Failed to delete timeslot');
    }
  }, []);

  // Get timeslots for a specific date
  const getTimeslotsForDate = useCallback((date: Date) => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return timeslots.filter((slot) => {
      const slotStart = new Date(slot.startTime);
      return slotStart >= startOfDay && slotStart <= endOfDay;
    });
  }, [timeslots]);

  // Get timeslots for a week
  const getTimeslotsForWeek = useCallback((startDate: Date) => {
    const startOfWeek = new Date(startDate);
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    return timeslots.filter((slot) => {
      const slotStart = new Date(slot.startTime);
      return slotStart >= startOfWeek && slotStart < endOfWeek;
    });
  }, [timeslots]);

  return {
    timeslots,
    currentTimeslot,
    upcomingTimeslots,
    isLoading,
    error,
    createTimeslot,
    updateTimeslot,
    deleteTimeslot,
    getTimeslotsForDate,
    getTimeslotsForWeek,
    refresh: fetchTimeslots,
  };
}
