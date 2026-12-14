import { Button } from "@/components/ui/button";


export default function ComboConflictNotice({
  active,
  onDeactivate,
  onReplacement,
}: {
  active: boolean;
  onDeactivate: () => void;
  onReplacement: () => void;
}) {
  return (
    <div className="space-y-2 rounded border border-border p-3 text-sm">
      <p>
        Cart-referenced contents cannot change, including references in expired
        guest carts awaiting cleanup. Your draft is preserved. Deactivation and
        replacement are separate actions.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button isAdmin variant="outline" disabled={!active} onClick={onDeactivate}>
          Deactivate existing combo
        </Button>
        <Button isAdmin variant="outline" onClick={onReplacement}>Create replacement from draft</Button>
      </div>
    </div>
  );
}
