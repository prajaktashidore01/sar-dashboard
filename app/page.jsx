import { load } from '../lib/load.js';
import Dashboard from './dashboard.jsx';
export default function Page() {
  return <Dashboard rows={load().live} />;
}
