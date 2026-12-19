import { api } from "@/shared/lib/axios";

export const getGroups = async (status?: string) => {
  const res = await api.get("/groups", {
    params: status ? { status } : undefined,
  });
  return res.data;
};
