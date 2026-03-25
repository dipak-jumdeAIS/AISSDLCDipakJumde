interface Props {
  label: string;
  count: number;
  accent?: string;
}

export default function SummaryCard({ label, count, accent = '#6366f1' }: Props) {
  return (
    <div
      style={{
        flex: '1 1 140px',
        background: '#fff',
        border: `2px solid ${accent}`,
        borderRadius: 10,
        padding: '1rem 1.25rem',
        minWidth: 120,
        boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
      }}
    >
      <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: accent }}>{count}</div>
    </div>
  );
}
