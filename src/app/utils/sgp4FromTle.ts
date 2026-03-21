import {
  twoline2satrec,
  propagate,
  gstime,
  eciToGeodetic,
  degreesLat,
  degreesLong,
} from "satellite.js";

export interface TleObject {
  TLE_LINE1: string;
  TLE_LINE2: string;
  OBJECT_NAME?: string;
}

/**
 * Runs one SGP4 propagation for the given TLE at the given time.
 * Logs position (ECI km) and velocity (km/s) to the console and returns the result.
 */
export function runOneSgp4Calculation(
  line1: string,
  line2: string,
  date: Date = new Date()
): {
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
} | null {
  const satrec = twoline2satrec(line1, line2);
  const positionAndVelocity = propagate(satrec, date);

  if (positionAndVelocity === null) {
    console.error(
      "SGP4 propagation failed:",
      (satrec as { error?: number }).error
    );
    return null;
  }

  const { position, velocity } = positionAndVelocity;
  const result = {
    position: { x: position.x, y: position.y, z: position.z },
    velocity: { x: velocity.x, y: velocity.y, z: velocity.z },
  };
  console.log("SGP4 result (ECI km, km/s):", result);
  return result;
}

export type SatRec = ReturnType<typeof twoline2satrec>;

function satrecHasError(satrec: SatRec): boolean {
  const code = (satrec as { error?: number }).error;
  return code !== undefined && code !== 0;
}

/**
 * Parses a TLE pair once. Use with {@link propagateSatrecToLatLonAlt} when sampling
 * many times for the same satellite (avoids re-parsing on every timestep).
 */
export function parseTleToSatrec(
  line1: string,
  line2: string
): SatRec | null {
  const satrec = twoline2satrec(line1, line2);
  if (satrecHasError(satrec)) {
    return null;
  }
  return satrec;
}

/**
 * Propagates an existing SGP4 record to geodetic lat/lng/height (WGS‑84).
 */
export function propagateSatrecToLatLonAlt(
  satrec: SatRec,
  date: Date
): { lat: number; lng: number; height: number } | null {
  const positionAndVelocity = propagate(satrec, date);

  if (positionAndVelocity === null || positionAndVelocity.position == null) {
    return null;
  }

  const gmst = gstime(date);
  const positionGd = eciToGeodetic(positionAndVelocity.position, gmst);

  const lat = degreesLat(positionGd.latitude);
  const lng = degreesLong(positionGd.longitude);
  const height = positionGd.height;

  return { lat, lng, height };
}

/**
 * Runs one SGP4 propagation and converts the result into geodetic
 * latitude/longitude/height (WGS‑84) suitable for visualization.
 */
export function runOneSgp4ToLatLonAlt(
  line1: string,
  line2: string,
  date: Date = new Date()
): { lat: number; lng: number; height: number } | null {
  const satrec = parseTleToSatrec(line1, line2);
  if (!satrec) {
    console.error("SGP4 TLE parse (geodetic) failed");
    return null;
  }
  const result = propagateSatrecToLatLonAlt(satrec, date);
  if (!result) {
    console.error(
      "SGP4 propagation (geodetic) failed:",
      (satrec as { error?: number }).error
    );
  }
  return result;
}

