import { Button } from "./Button";

export function Pagination({ page, pages = 1, total, onChange }) {
  if (!total) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand px-4 py-3 text-sm text-muted">
      <span>
        Page {page} of {Math.max(1, pages)} · {total} total
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
