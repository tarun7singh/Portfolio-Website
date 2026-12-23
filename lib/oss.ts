import { IContributions } from "components/OpenSource/libs/Repo/props";

const CONTRIBUTIONS_URL =
  "https://data.tarunsingh.dev/portfolio-assets/tarun-pull-requests.json";

export async function getOpenSourceContributions(): Promise<IContributions> {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) return {};
    const data = (await response.json()) as IContributions;
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}
