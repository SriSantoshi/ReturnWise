import { Link } from 'react-router-dom';
import { Empty } from '../components/ui';
export default function NotFound() {
  return <Empty title="Page not found" text="This address doesn’t match anything in ReturnWise."><Link to="/app" className="btn primary">Go to Overview</Link></Empty>;
}
