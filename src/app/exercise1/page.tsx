import Exercise1 from "@/components/Exercise1";
import { headers } from "next/headers";

async function getBaseUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export default async function Exercise1Page() {
  try {
    const res = await fetch(`${await getBaseUrl()}/api/range/normal`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return <Exercise1 error={`Failed to fetch normal range: ${res.status}`} />;
    }
    const data = (await res.json()) as { min: number; max: number };
    return <Exercise1 data={data} />;
  } catch (e) {
    return (
      <Exercise1
        error={e instanceof Error ? e.message : "Unknown error while loading"}
      />
    );
  }
}
