import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type Booking,
  BookingStatus,
  RideType,
  type UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

// ─── User Profile ────────────────────────────────────────────────────────────

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.createUserProfile(name);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

// ─── Booking ─────────────────────────────────────────────────────────────────

export function useEstimateFare() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      rideType,
      pickupLocation,
      dropLocation,
    }: {
      rideType: RideType;
      pickupLocation: string;
      dropLocation: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.estimateFare(rideType, pickupLocation, dropLocation);
    },
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      pickupLocation,
      dropLocation,
      rideType,
    }: {
      pickupLocation: string;
      dropLocation: string;
      rideType: RideType;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createBooking(pickupLocation, dropLocation, rideType);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
    },
  });
}

export function useGetBooking(bookingId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking>({
    queryKey: ["booking", bookingId?.toString()],
    queryFn: async () => {
      if (!actor || bookingId === null) throw new Error("Invalid");
      return actor.getBooking(bookingId);
    },
    enabled: !!actor && !isFetching && bookingId !== null,
    refetchInterval: 3000,
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.cancelBooking(bookingId);
    },
    onSuccess: (_data, bookingId) => {
      void queryClient.invalidateQueries({
        queryKey: ["booking", bookingId.toString()],
      });
      void queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
    },
  });
}

export function useRideHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["rideHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRideHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export { BookingStatus, RideType };
