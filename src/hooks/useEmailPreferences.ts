"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth";

interface EmailPreferences {
  emailAlertsPaused: boolean;
}

export function useEmailPreferences() {
  const { data: session, isPending: isSessionPending } = useSession();
  const queryClient = useQueryClient();
  const queryKey = ["email-preferences", session?.user.id] as const;
  const query = useQuery({
    queryKey,
    queryFn: () =>
      api
        .get<EmailPreferences>("/api/users/me/email-preferences", { timeout: 10_000 })
        .then((response) => response.data),
    enabled: !isSessionPending && Boolean(session),
    staleTime: 60_000,
    retry: 0,
  });

  const mutation = useMutation({
    mutationFn: (emailAlertsPaused: boolean) =>
      api
        .patch<EmailPreferences>("/api/users/me/email-preferences", { emailAlertsPaused }, { timeout: 10_000 })
        .then((response) => response.data),
    onMutate: async (emailAlertsPaused) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<EmailPreferences>(queryKey);
      queryClient.setQueryData<EmailPreferences>(queryKey, { emailAlertsPaused });
      return { previous };
    },
    onSuccess: (preferences) => {
      queryClient.setQueryData(queryKey, preferences);
      toast.success(preferences.emailAlertsPaused ? "Price alert emails paused" : "Price alert emails resumed");
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      toast.error("Could not update email preferences");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  return { ...query, updatePaused: mutation.mutate, isUpdating: mutation.isPending };
}
