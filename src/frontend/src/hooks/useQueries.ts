import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, MediaType, Media } from '../backend';
import { ExternalBlob } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Group Queries
export function useGetUserGroups() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['userGroups'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserGroups();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetGroup(groupId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['group', groupId],
    queryFn: async () => {
      if (!actor || !groupId) throw new Error('Actor or groupId not available');
      return actor.getGroup(groupId);
    },
    enabled: !!actor && !actorFetching && !!groupId,
  });
}

export function useCreateGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createGroup(groupName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
    },
  });
}

export function useJoinGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ groupId, joinCode }: { groupId: string; joinCode: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.joinGroup(groupId, joinCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userGroups'] });
    },
  });
}

// Media Queries
export function useGetGroupMedia(groupId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Media[]>({
    queryKey: ['groupMedia', groupId],
    queryFn: async () => {
      if (!actor || !groupId) return [];
      const media = await actor.getGroupMedia(groupId);
      // Sort by upload time descending (newest first)
      return media.sort((a, b) => Number(b.uploadTime - a.uploadTime));
    },
    enabled: !!actor && !actorFetching && !!groupId,
  });
}

export function useUploadMedia() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      fileName,
      blob,
      mediaType,
    }: {
      groupId: string;
      fileName: string;
      blob: ExternalBlob;
      mediaType: MediaType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadMedia(groupId, fileName, blob, mediaType);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['groupMedia', variables.groupId] });
    },
  });
}

export function useGetMediaBlob() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ groupId, mediaId }: { groupId: string; mediaId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getMediaBlob(groupId, mediaId);
    },
  });
}
