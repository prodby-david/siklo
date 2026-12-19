import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  changePasswordSchema,
  type ChangePasswordDTO,
} from "@siklo/shared-schemas";
import { toast } from "sonner";
import { changeUserPassword } from "../api/changeUserPassword";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

export default function useSecuritySettings() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ChangePasswordDTO>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSubmit = async (data: ChangePasswordDTO) => {
    try {
      await changeUserPassword(data);
      queryClient.clear();
      toast.success("Password changed successfully. Please sign in again.");
      reset();
      router.replace("/signin");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Change password failed"));
    }
  };

  const onInvalid = (formErrors: FieldErrors<ChangePasswordDTO>) => {
    const firstError = Object.values(formErrors)[0]?.message;
    toast.error(
      firstError
        ? String(firstError)
        : "Please fill in all password fields correctly.",
    );
  };

  return {
    register,
    errors,
    isSubmitting,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(onSubmit, onInvalid)(e),
  };
}
