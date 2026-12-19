import { useForm, useWatch, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type JoinGroupBodyDTO,
  joinGroupBodySchema,
} from "@siklo/shared-schemas";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useJoinGroup from "./useJoinGroup";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/shared/utils/error.helper";

export default function useInviteCode() {
  const router = useRouter();
  const joinGroup = useJoinGroup();
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<JoinGroupBodyDTO>({
    resolver: zodResolver(joinGroupBodySchema) as Resolver<JoinGroupBodyDTO>,
    defaultValues: {
      inviteCode: "",
    },
  });

  const [showModal, setShowModal] = useState(false);

  const inviteCodeValue = useWatch({ control, name: "inviteCode" });

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleReset = () => {
    reset();
  };

  const handleShowModal = () => {
    setShowModal((prev) => !prev);
    if (showModal) {
      handleReset();
    }
  };

  const handleJoin = async (code: string, slot?: number) => {
    try {
      const res = await joinGroup.mutateAsync({
        inviteCode: code,
        position: slot,
      });
      toast.success("Group joined successfully");
      if (res?.groupId) {
        router.push(`/group/${res.groupId}`);
      }
      resetTimerRef.current = setTimeout(() => {
        handleReset();
        setShowModal(false);
      }, 500);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to join group"));
    }
  };

  const onSubmit = async (data: JoinGroupBodyDTO) => {
    await handleJoin(data.inviteCode);
  };

  return {
    register,
    handleSubmit: (e?: React.BaseSyntheticEvent) =>
      handleSubmit(onSubmit, (formErrors) => {
        const firstKey = Object.keys(formErrors)[0] as keyof typeof formErrors;
        const errorMsg =
          formErrors[firstKey]?.message || "Please enter a valid invite code.";
        toast.error(errorMsg);
      })(e),
    errors,
    isSubmitting: isSubmitting || joinGroup.isPending,
    showModal,
    setShowModal,
    reset: handleReset,
    handleShowModal,
    inviteCodeValue,
  };
}
