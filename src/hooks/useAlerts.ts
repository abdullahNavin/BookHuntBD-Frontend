"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth";
import type { PriceAlert, AlertPayload, UpdateAlertPayload } from "@/types/alert";

export function useAlerts() {
  const { data: session, isPending } = useSession();
  const queryKey = ["alerts", session?.user.id] as const;
  return useQuery<PriceAlert[]>({
    queryKey,
    queryFn: () => api.get<PriceAlert[]>("/api/alerts").then((r) => r.data),
    enabled: !isPending && !!session,
  });
}

export function useCreateAlert() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  const queryKey = ["alerts", session?.user.id] as const;
  return useMutation({
    mutationFn: (alert: AlertPayload) => api.post("/api/alerts", alert),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast.success("Price alert created");
    },
    onError: () => toast.error("Failed to create alert. Try again."),
  });
}

export function useUpdateAlert() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  const queryKey = ["alerts", session?.user.id] as const;
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAlertPayload }) =>
      api.patch<PriceAlert>(`/api/alerts/${id}`, data).then((response) => response.data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey });
      const previous = qc.getQueryData<PriceAlert[]>(queryKey);
      qc.setQueryData<PriceAlert[]>(queryKey, (old) => old?.map((alert) =>
        alert.id === id
          ? { ...alert, ...data, ...(data.isActive === true || data.targetPrice !== undefined ? { notifiedAt: null } : {}) }
          : alert
      ));
      return { previous };
    },
    onSuccess: () => toast.success("Alert updated"),
    onError: (_error, _variables, context) => {
      qc.setQueryData(queryKey, context?.previous);
      toast.error("Could not update this alert");
    },
    onSettled: () => qc.invalidateQueries({ queryKey }),
  });
}

export function useDeleteAlert() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  const queryKey = ["alerts", session?.user.id] as const;
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/alerts/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<PriceAlert[]>(queryKey);
      qc.setQueryData<PriceAlert[]>(
        queryKey,
        (old) => old?.filter((a) => a.id !== id) ?? []
      );
      return { prev };
    },
    onSuccess: () => toast.success("Alert deleted"),
    onError: (_err, _vars, ctx) => {
      qc.setQueryData(queryKey, ctx?.prev);
      toast.error("Failed to delete alert");
    },
    onSettled: () => qc.invalidateQueries({ queryKey }),
  });
}
