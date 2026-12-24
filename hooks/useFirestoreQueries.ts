'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/contexts/AuthContext';
import { getCoaches, getContacts, getEventLogistics } from '@/lib/firebase-coaches';
import { getEventById } from '@/lib/firebase-events';
import { getEventsByProfile } from '@/lib/firebase-multi-profile';

export const queryKeys = {
  events: (profileType: 'team' | 'individual', uid?: string) =>
    ['events', profileType, profileType === 'individual' ? uid : 'shared'] as const,
  event: (eventId: string | null) => ['event', eventId] as const,
  logistics: (eventId: string | null) => ['logistics', eventId] as const,
  coaches: ['coaches'] as const,
  contacts: ['contacts'] as const,
};

export function useEventsQuery() {
  const { user, isLoading: authLoading, isTeamMode } = useAuth();
  const profileType = isTeamMode ? 'team' : 'individual';

  return useQuery({
    queryKey: queryKeys.events(profileType, user?.uid),
    queryFn: () => getEventsByProfile(profileType, user!.uid),
    enabled: !authLoading && !!user?.uid,
  });
}

export function useEventQuery(eventId: string | null) {
  const { user, isLoading: authLoading } = useAuth();

  return useQuery({
    queryKey: queryKeys.event(eventId),
    queryFn: () => getEventById(eventId!),
    enabled: !authLoading && !!user?.uid && !!eventId,
  });
}

export function useEventLogisticsQuery(eventId: string | null) {
  const { user, isLoading: authLoading } = useAuth();

  return useQuery({
    queryKey: queryKeys.logistics(eventId),
    queryFn: () => getEventLogistics(eventId!),
    enabled: !authLoading && !!user?.uid && !!eventId,
  });
}

export function useCoachesQuery() {
  const { user, isLoading: authLoading } = useAuth();

  return useQuery({
    queryKey: queryKeys.coaches,
    queryFn: getCoaches,
    enabled: !authLoading && !!user?.uid,
  });
}

export function useContactsQuery() {
  const { user, isLoading: authLoading } = useAuth();

  return useQuery({
    queryKey: queryKeys.contacts,
    queryFn: getContacts,
    enabled: !authLoading && !!user?.uid,
  });
}

export function useInvalidateEventFlowQueries() {
  const queryClient = useQueryClient();

  return {
    invalidateEvents: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
    invalidateEvent: (eventId: string) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.event(eventId) }),
    invalidateLogistics: (eventId: string) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.logistics(eventId) }),
    invalidateCoaches: () => queryClient.invalidateQueries({ queryKey: queryKeys.coaches }),
    invalidateContacts: () => queryClient.invalidateQueries({ queryKey: queryKeys.contacts }),
  };
}
