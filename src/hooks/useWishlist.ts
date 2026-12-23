"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth";
import type { WishlistItem, WishlistPayload } from "@/types/wishlist";

export function useWishlist() {
  const { data: session, isPending } = useSession();
  const queryKey = ["wishlist", session?.user.id] as const;
  return useQuery<WishlistItem[]>({
    queryKey,
    queryFn: () => api.get<WishlistItem[]>("/api/wishlist").then((r) => r.data),
    enabled: !isPending && !!session,
  });
}

export function useAddToWishlist() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  const queryKey = ["wishlist", session?.user.id] as const;
  return useMutation({
    mutationFn: (book: WishlistPayload) => api.post("/api/wishlist", book),
    onMutate: async (book) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<WishlistItem[]>(queryKey);
      qc.setQueryData<WishlistItem[]>(queryKey, (old) => {
        if (old?.some((item) => item.link === book.link)) return old;
        return [...(old ?? []), { ...book, id: `temp-${Date.now()}` }];
      });
      return { prev };
    },
    onSuccess: () => toast.success("Added to wishlist"),
    onError: (_err, _vars, ctx) => {
      qc.setQueryData(queryKey, ctx?.prev);
      toast.error("Failed to add to wishlist");
    },
    onSettled: () => qc.invalidateQueries({ queryKey }),
  });
}

export function useRemoveFromWishlist() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  const queryKey = ["wishlist", session?.user.id] as const;
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/wishlist/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<WishlistItem[]>(queryKey);
      qc.setQueryData<WishlistItem[]>(
        queryKey,
        (old) => old?.filter((item) => item.id !== id) ?? []
      );
      return { prev };
    },
    onSuccess: () => toast.success("Removed from wishlist"),
    onError: (_err, _vars, ctx) => {
      qc.setQueryData(queryKey, ctx?.prev);
      toast.error("Failed to remove from wishlist");
    },
    onSettled: () => qc.invalidateQueries({ queryKey }),
  });
}
