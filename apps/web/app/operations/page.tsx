import Link from 'next/link';
export default function OperationsRoute(){
  return <main className="unsupported-route">
    <p className="eyebrow">OPERATIONS NAVIGATION</p>
    <h1>Operations console</h1>
    <p>This route is a navigation context, not a full operations dashboard. Use the root workspace for verified role-aware risk and audit views.</p>
    <Link className="primary" href="/">Open verified operations workspace</Link>
  </main>
}
