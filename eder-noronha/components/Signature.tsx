// Assinatura tipográfica provisória (o logo oficial não foi enviado).
export default function Signature({ className = "" }: { className?: string }) {
  return (
    <span className={`signature ${className}`} aria-label="Eder Noronha">
      <span className="signature__a" aria-hidden="true">Eder</span>
      <span className="signature__b" aria-hidden="true">Noronha</span>
    </span>
  );
}
