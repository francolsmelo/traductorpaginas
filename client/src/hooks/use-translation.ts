import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CreateTranslationRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Fetch translation history
export function useHistory() {
  return useQuery({
    queryKey: [api.history.list.path],
    queryFn: async () => {
      const res = await fetch(api.history.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.history.list.responses[200].parse(await res.json());
    },
  });
}

// Perform a new translation
export function useTranslate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTranslationRequest) => {
      const res = await fetch(api.translate.process.path, {
        method: api.translate.process.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        // Handle explicit validation errors or generic server errors
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Invalid URL or parameters");
        }
        throw new Error("Translation failed. Please check the URL and try again.");
      }

      return api.translate.process.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate history so the new translation shows up in the sidebar
      queryClient.invalidateQueries({ queryKey: [api.history.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Translation Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
