import Link from 'next/link';
export default function CustomerRoute(){
  return <main className="unsupported-route">
    <p className="eyebrow">CUSTOMER NAVIGATION</p>
    <h1>Customer workspace</h1>
    <p>This route is a navigation context, not a separate dashboard. Use the root workspace for the verified login, wallet, transfer and transaction views.</p>
    <Link className="primary" href="/">Open verified wallet workspace</Link>
  </main>
}
