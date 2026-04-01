import Exercise2 from "@/components/Exercise2";
import { headers } from "next/headers";

async function getBaseUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export default async function Exercise2Page() {
  try {
    const res = await fetch(`${await getBaseUrl()}/api/range/fixed`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return <Exercise2 error={`Failed to fetch fixed range: ${res.status}`} />;
    }
    const data = (await res.json()) as { rangeValues: number[] };
    return <Exercise2 data={data} />;
  } catch (e) {
    return (
      <Exercise2
        error={e instanceof Error ? e.message : "Unknown error while loading"}
      />
    );
  }
}
