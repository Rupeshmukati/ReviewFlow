import { Check, Copy, Sparkles } from 'lucide-react';

export default function ReviewDraftCard({ draft, index, selected, onChange, onSelect, onCopy }) {
  return (
    <article className={`draft-card${selected ? ' draft-selected' : ''}`}>
      <div className="draft-heading">
        <button className="draft-select" onClick={onSelect} aria-pressed={selected}>
          <span className="draft-radio">{selected && <Check size={12} />}</span>
          <span><Sparkles size={15} /> विकल्प {index + 1}</span>
        </button>
        <button className="icon-button" onClick={onCopy} aria-label="ड्राफ़्ट कॉपी करें"><Copy size={16} /></button>
      </div>
      <textarea className="draft-editor" value={draft} onChange={(event) => onChange(event.target.value)} maxLength={500} rows={3} aria-label={`ड्राफ़्ट ${index + 1} संपादित करें`} />
      <span className="draft-note">अपने वास्तविक अनुभव से मिलान करें; चाहें तो पोस्ट करने से पहले संपादित करें।</span>
    </article>
  );
}
