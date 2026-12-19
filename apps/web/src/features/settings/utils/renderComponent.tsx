import ProfileSettings from "../components/ProfileSettings";
import SecuritySettings from "../components/SecuritySettings";
import PaymentSettings from "../components/PaymentSettings";
import type { SettingsTabId } from "../types/settings.types";

export const SETTINGS_COMPONENTS: Record<
  SettingsTabId,
  React.ComponentType
> = {
  profile: ProfileSettings,
  security: SecuritySettings,
  payments: PaymentSettings,
};
