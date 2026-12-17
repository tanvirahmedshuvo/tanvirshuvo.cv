export default function Label({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <span className={`label${center ? ' center' : ''}`}>
      <span className="label-ic" aria-hidden="true">↘</span>{children}
    </span>
  );
}
