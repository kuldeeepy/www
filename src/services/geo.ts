import { fetchJson } from "./http";

type GeoResponse = { city?: string; region?: string; country?: string };

const isPlaceName = (s: string | undefined): s is string =>
  typeof s === "string" && s.length > 1 && /[a-zA-Z]/.test(s);

/** The visitor's city, or null when it can't be worked out. */
export async function getVisitorCity(): Promise<string | null> {
  try {
    const { city, region, country } = await fetchJson<GeoResponse>(
      "https://get.geojs.io/v1/ip/geo.json",
    );
    // A city with no usable region or country is a sign the lookup is junk.
    return isPlaceName(city) && isPlaceName(region || country) ? city : null;
  } catch {
    return null;
  }
}
