import axios from "axios";
import { api } from "@/shared/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

export const useSignOut = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await api.post("/auth/signout");
      } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return;
        }
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.cancelQueries();
      if (typeof window !== "undefined") {
        window.location.replace("/");
        return;
      }
      queryClient.clear();
      router.replace("/");
    },
    onError: (error: unknown) => {
      toast.error(
        getApiErrorMessage(error, "Failed to sign out. Please try again."),
      );
    },
  });
};
