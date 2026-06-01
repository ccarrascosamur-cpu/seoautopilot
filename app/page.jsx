import { isAuthed } from "../lib/guard";
import { getStores } from "../lib/stores";
import Login from "./components/Login";
import Panel from "./components/Panel";

export const dynamic = "force-dynamic";

export default async function Page() {
  if (!isAuthed()) return <Login />;
  const allStores = await getStores();
  const stores = allStores.map((s) => ({
    id: s.id,
    name: s.name,
    domain: s.domain,
    connected: !!s.token,
  }));
  return <Panel stores={stores} />;
}
