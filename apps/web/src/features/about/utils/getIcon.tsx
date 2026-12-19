import {
  Eye,
  Calculator,
  Globe,
  HandCoins,
  Lock,
  ShieldCheck,
  FileText,
} from "lucide-react";

export default function getIcon(
  id: string,
  brandAccentColor: string = "text-brand-accent",
) {
  const className = `h-5 w-5 ${brandAccentColor}`;
  switch (id) {
    case "visibility":
      return <Eye className={className} />;
    case "math":
      return <Calculator className={className} />;
    case "philippine":
      return <Globe className={className} />;
    case "no-fees":
      return <HandCoins className={className} />;
    case "private-access":
    case "cycle-governance":
      return <Lock className={className} />;
    case "non-custodial-flow":
      return <ShieldCheck className={className} />;
    case "activity-log":
      return <FileText className={className} />;
    default:
      return null;
  }
}
