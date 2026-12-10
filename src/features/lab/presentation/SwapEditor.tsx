import { useState } from 'react';
import { Button } from '@/design-system';
import { type Experiment } from '@/features/lab/domain/experiment';
import { catalogue, findCard } from '@/features/strip';

interface Props {
  name: string;
  original: string[];
  onSave: (x: Experiment) => void;
  onCancel: () => void;
  answer?: boolean;
}
export function SwapEditor({ name, original, onSave, onCancel, answer = false }: Props) {
  const [removed, setRemoved] = useState(original[0] ?? '');
  const available = catalogue.filter((card) => !original.includes(card.id));
  const [added, setAdded] = useState(available[0]?.id ?? '');
  const [reason, setReason] = useState('');
  return (
    <form
      className="flex flex-col gap-4 rounded-card border border-line bg-panel p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ name, original: [...original], removed, added, reason: reason.trim() });
      }}
    >
      <h2 className="text-subheading">{answer ? 'Your one-card answer' : 'Start one experiment'}</h2>
      <p className="text-small text-ink-muted">
        Keep seven cards. Choose one change and your own reason. Nothing here predicts a win.
      </p>
      <label className="flex flex-col gap-2">
        Take out
        <select
          className="min-h-12 rounded-tile border border-line bg-page px-3 text-body"
          value={removed}
          onChange={(e) => {
            setRemoved(e.target.value);
          }}
        >
          {original.map((id) => (
            <option key={id} value={id}>
              {findCard(id)?.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2">
        Put in
        <select
          className="min-h-12 rounded-tile border border-line bg-page px-3 text-body"
          value={added}
          onChange={(e) => {
            setAdded(e.target.value);
          }}
        >
          {available.map((card) => (
            <option key={card.id} value={card.id}>
              {card.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2">
        My reason
        <input
          required
          maxLength={120}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
          }}
          className="min-h-12 rounded-tile border border-line bg-page px-3 text-body"
          placeholder="What do you want to test?"
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={!reason.trim()}>
          {answer ? 'Preview answer' : 'Make active'}
        </Button>
        <Button variant="subtle" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
