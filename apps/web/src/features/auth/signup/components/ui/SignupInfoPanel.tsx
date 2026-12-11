import { Users, TrendingUp, ShieldCheck } from "lucide-react";
import AuthInfoPanel from "@/features/auth/shared/components/AuthInfoPanel";
import type { FeatureHighlight } from "@/features/auth/shared/types/auth-info.types";

const signupHighlights: FeatureHighlight[] = [
  {
    icon: <Users className="h-4 w-4" />,
    title: "Build Trust",
    description: "Coordinate contributions and payouts with full visibility.",
  },
  {
    icon: <TrendingUp className="h-4 w-4" />,
    title: "Reach Goals Faster",
    description: "Hit shared savings milestones on a clear turn schedule.",
  },
  {
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Zero Spreadsheet Errors",
    description: "Replace manual notebooks with an automatic group log.",
  },
];

export default function SignupInfoPanel() {
  return (
    <AuthInfoPanel
      title="Start your savings cycle today."
      subtitle="Join or start a transparent Paluwagan circle with people you trust."
      highlights={signupHighlights}
    />
  );
}
