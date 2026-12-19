import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateGroupDTO } from "@siklo/shared-schemas";
import { createGroup } from "../api/createGroup";

export default function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGroupDTO) => createGroup(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
        queryClient.invalidateQueries({ queryKey: ["nearest-due"] }),
      ]);
    },
  });
}
