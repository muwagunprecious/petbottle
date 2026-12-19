import Link from 'next/link';

export function JoinMovementLink({ label = 'Join the Guinness World Record', className = 'btn btn-primary' }: { label?: string; className?: string }) {
  return <Link href="/join" className={className}>{label}</Link>;
}