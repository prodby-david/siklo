import type {
  Control,
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  UseFormTrigger,
} from "react-hook-form";
import type {
  CreateGroupDTO,
  PaymentAccountDetailsDTO,
} from "@siklo/shared-schemas";
import type { PaymentMethodKey } from "./group.types";

export interface CreateGroupFormFieldsProps {
  register: UseFormRegister<CreateGroupDTO>;
  errors: FieldErrors<CreateGroupDTO>;
  payoutSequence?: string;
  selectedBillingCycle?: string;
  setValue: UseFormSetValue<CreateGroupDTO>;
  watch: UseFormWatch<CreateGroupDTO>;
  control: Control<CreateGroupDTO>;
  trigger?: UseFormTrigger<CreateGroupDTO>;
  isPending: boolean;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void> | void;
}

export interface PayoutSequenceSelectorProps {
  selectedSequence?: string;
  isPending?: boolean;
  onSelectSequence: (sequence: "RANDOM" | "MANUAL" | "FREECHOOSING") => void;
}

export interface OrganizerParticipationSelectorProps {
  control: Control<CreateGroupDTO>;
  isPending: boolean;
  register: UseFormRegister<CreateGroupDTO>;
  setValue: UseFormSetValue<CreateGroupDTO>;
  errors: FieldErrors<CreateGroupDTO>;
}

export interface OrganizerParticipationOptionProps {
  title: string;
  description: string;
  isSelected: boolean;
  isPending: boolean;
  onSelect: () => void;
}

export interface OrganizerFeeFieldProps {
  register: UseFormRegister<CreateGroupDTO>;
  setValue: UseFormSetValue<CreateGroupDTO>;
  errors: FieldErrors<CreateGroupDTO>;
  isPending: boolean;
}

export interface GroupPaymentMethodSelectorProps {
  selectedMethods: PaymentMethodKey[];
  organizerAccounts?: PaymentAccountDetailsDTO;
  isPending: boolean;
  onToggleMethod: (method: PaymentMethodKey) => void;
}

export interface CreateGroupScheduleFieldsProps {
  register: UseFormRegister<CreateGroupDTO>;
  errors: FieldErrors<CreateGroupDTO>;
  selectedPayoutSequence: string;
  selectedBillingCycle: string;
  isPending: boolean;
  onSelectPayoutSequence: (
    sequence: "RANDOM" | "MANUAL" | "FREECHOOSING",
  ) => void;
  onSelectBillingCycle: (cycle: string) => void;
}

export interface CreateGroupBasicsFieldsProps {
  register: UseFormRegister<CreateGroupDTO>;
  setValue: UseFormSetValue<CreateGroupDTO>;
  errors: FieldErrors<CreateGroupDTO>;
  isPending: boolean;
}

export interface CreateGroupSubmitButtonProps {
  isPending: boolean;
}
