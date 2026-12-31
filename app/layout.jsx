import Link from 'next/link';
import './globals.css';
export const metadata = { title: 'SAR weekly review' };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <h1>SAR weekly review</h1>
          <nav>
            <Link href="/">Dashboard</Link>
            <Link href="/quality">Data quality</Link>
            <Link href="/enquiries">Enquiries</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
