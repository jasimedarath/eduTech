import { PageLoader } from "@/components/ui/PageLoader";

export default function Loading() {
  return <PageLoader title="Loading admin workspace" message="Fetching school users, usage, and institution data..." />;
}
