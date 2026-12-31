import AsiDashboard from "@/components/AsiDashboard";
import { buildApiState, readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialState = buildApiState(readStore());
  return <AsiDashboard initialState={initialState} />;
}
