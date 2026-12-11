import { Plus } from "lucide-react";
import Link from "next/link";

export default function CreateGroupButton() {
  return (
    <Link
      href="/group/create"
      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent px-4 text-xs font-bold text-brand-accent-foreground transition-colors duration-150 hover:bg-brand-accent-hover active:scale-98"
    >
      <Plus className="h-4 w-4 stroke-[2.5]" />
      <span>Create Group</span>
    </Link>
  );
}
