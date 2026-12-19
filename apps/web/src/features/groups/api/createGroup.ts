import { api } from "@/shared/lib/axios";
import type { CreateGroupDTO } from "@siklo/shared-schemas";

export const createGroup = async (data: CreateGroupDTO) => {
  const res = await api.post("/groups", data);
  return res.data;
};
