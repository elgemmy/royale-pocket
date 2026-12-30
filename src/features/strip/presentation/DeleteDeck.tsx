import { useEffect, useRef, useState } from 'react';

import { Button } from '@/design-system';

/** Deleting can't be undone, so it takes a second tap. */
export function DeleteDeck({ name, onDelete }: { name: string; onDelete: () => void }) {
  const [asking, setAsking] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  useEffect(() => {
    if (asking || asked.current) group.current?.querySelector('button')?.focus();
    asked.current = asking;
  }, [asking]);

  return (
    <div
      ref={group}
      role="group"
      aria-label="Delete deck"
      className="flex flex-col gap-3 border-t border-line pt-5"
    >
      {asking ? (
        <>
          <p className="wrap-anywhere">Delete “{name}”? You can’t undo this.</p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setAsking(false);
              }}
            >
              Keep it
            </Button>
            <Button variant="outline" onClick={onDelete}>
              Yes, delete
            </Button>
          </div>
        </>
      ) : (
        <Button
          variant="subtle"
          className="self-start"
          onClick={() => {
            setAsking(true);
          }}
        >
          Delete deck
        </Button>
      )}
    </div>
  );
}
