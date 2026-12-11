import JoinGroupButton from "../buttons/JoinGroup";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import { FormInput as Input } from "@/shared/components/inputs";
import useInviteCode from "../../hooks/useInviteCode";
import { LogIn } from "lucide-react";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";

export default function JoinGroupModal() {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    showModal,
    setShowModal,
    handleShowModal,
  } = useInviteCode();

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogTrigger render={<JoinGroupButton onClick={handleShowModal} />} />
      <DialogContent className="sm:max-w-md rounded-sm">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold tracking-tight text-foreground">
              Join Group
            </DialogTitle>
            <DialogDescription>
              <span className="block text-xs text-neutral-subtext">
                Enter the group invite code shared by your organizer.
              </span>
            </DialogDescription>
          </DialogHeader>
          <Input
            label="inviteCode"
            labelText=""
            placeholder="Invite Code"
            className="mt-4 font-mono uppercase tracking-wider"
            register={register}
            errors={errors}
          />
          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={isSubmitting}
            className="mt-5 w-full text-xs font-extrabold"
          >
            <ActionStateLabel
              state={isSubmitting ? "loading" : "idle"}
              idleLabel="Join Group"
              loadingLabel="Joining Group..."
              idleIcon={<LogIn className="h-4 w-4" />}
            />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
