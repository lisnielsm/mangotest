export type NormalRangeResponse = {
  min: number;
  max: number;
};

export type FixedRangeResponse = {
  rangeValues: number[];
};

export async function fetchNormalRange(): Promise<NormalRangeResponse> {
  const res = await fetch("/api/range/normal", { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch normal range: ${res.status}`);
  }
  return (await res.json()) as NormalRangeResponse;
}

export async function fetchFixedRange(): Promise<FixedRangeResponse> {
  const res = await fetch("/api/range/fixed", { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch fixed range: ${res.status}`);
  }
  return (await res.json()) as FixedRangeResponse;
}

