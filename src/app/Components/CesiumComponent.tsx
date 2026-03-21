"use client";

import React from "react";
import type { CesiumType } from "../types/cesium";
import { Cesium3DTileset, type Entity, type Viewer } from "cesium";
import type { Position } from "../types/position";
import { useSelectedSatellite } from "../context/SelectedSatelliteContext";
import type { TleObject } from "../utils/sgp4FromTle";
import {
  parseTleToSatrec,
  propagateSatrecToLatLonAlt,
} from "../utils/sgp4FromTle";
import { dateToJulianDate } from "../example_utils/date";
import { useCesiumControls } from "../context/CesiumControlsContext";
//NOTE: This is required to get the stylings for default Cesium UI and controls
import "cesium/Build/Cesium/Widgets/widgets.css";

//NOTE: This is required for cpx/Next 16
if (typeof window !== "undefined") {
  (window as any).CESIUM_BASE_URL = "/cesium";
}

/** LEO nominal period for sampling window (~90 min). */
const ORBIT_PERIOD_SEC = 90 * 60;
/** Shorter window = fewer samples and faster startup. */
const ORBIT_WINDOW_ORBITS = 2;
/** Coarser steps = fewer SGP4 samples per satellite (was 10s). */
const SAMPLE_STEP_MS = 60_000;

export const CesiumComponent: React.FunctionComponent<{
  CesiumJs: CesiumType;
  positions: Position[];
  tleEntries?: TleObject[];
}> = ({ CesiumJs, positions, tleEntries }) => {
  const cesiumViewer = React.useRef<Viewer | null>(null);
  const cesiumContainerRef = React.useRef<HTMLDivElement>(null);
  const addedScenePrimitives = React.useRef<Cesium3DTileset[]>([]);
  const orbitEntitiesRef = React.useRef<Entity[]>([]);
  const entityIdToTleRef = React.useRef<Map<string, TleObject>>(new Map());
  const [isLoaded, setIsLoaded] = React.useState(false);
  const { selectedSatellite, setSelectedSatellite } = useSelectedSatellite();
  const { setControls } = useCesiumControls();
  const hasBootstrappedSceneRef = React.useRef(false);

  const cleanUpPrimitives = React.useCallback(() => {
    //On NextJS 13.4+, React Strict Mode is on by default.
    //The block below will remove all added primitives from the scene.
    addedScenePrimitives.current.forEach((scenePrimitive) => {
      if (cesiumViewer.current !== null) {
        cesiumViewer.current.scene.primitives.remove(scenePrimitive);
      }
    });
    addedScenePrimitives.current = [];
  }, []);

  const initializeCesiumJs = React.useCallback(() => {
    const viewer = cesiumViewer.current;
    if (viewer === null || hasBootstrappedSceneRef.current) {
      return;
    }
    hasBootstrappedSceneRef.current = true;

    cleanUpPrimitives();

    // OSM buildings load in the background so the globe can mark ready without waiting on ion.
    CesiumJs.createOsmBuildingsAsync()
      .then((osmBuildingsTileset) => {
        if (cesiumViewer.current === null || cesiumViewer.current.isDestroyed()) {
          return;
        }
        const primitive = cesiumViewer.current.scene.primitives.add(
          osmBuildingsTileset
        );
        addedScenePrimitives.current.push(primitive);
      })
      .catch(() => {
        /* optional layer; ignore load failure */
      });

    positions.forEach((p) => {
      viewer.entities.add({
        position: CesiumJs.Cartesian3.fromDegrees(
          p.lng,
          p.lat,
          p.height ?? 0
        ),
        point: {
          pixelSize: 5,
          color: CesiumJs.Color.YELLOW,
          outlineColor: CesiumJs.Color.BLACK,
          outlineWidth: 1,
        },
      });
    });

    setIsLoaded(true);
  }, [positions, cleanUpPrimitives, CesiumJs]);

  React.useEffect(() => {
    if (cesiumViewer.current === null && cesiumContainerRef.current) {
      //OPTIONAL: Assign access Token here
      //Guide: https://cesium.com/learn/ion/cesium-ion-access-tokens/
      CesiumJs.Ion.defaultAccessToken = `${process.env.NEXT_PUBLIC_CESIUM_TOKEN}`;

      //NOTE: Always utilize CesiumJs; do not import them from "cesium"
      cesiumViewer.current = new CesiumJs.Viewer(cesiumContainerRef.current, {
        //Using the Sandcastle example below
        //https://sandcastle.cesium.com/?src=3D%20Tiles%20Feature%20Styling.html
        terrain: CesiumJs.Terrain.fromWorldTerrain(),
        animation: false,
        timeline: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        baseLayerPicker: false,
        navigationHelpButton: false,
        infoBox: false,
        selectionIndicator: false,
        fullscreenButton: false,
      });

      //NOTE: Example of configuring a Cesium viewer
      cesiumViewer.current.clock.clockStep =
        CesiumJs.ClockStep.SYSTEM_CLOCK_MULTIPLIER;
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (isLoaded) return;
    initializeCesiumJs();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions, isLoaded]);

  // When tleEntries are provided and viewer is ready: sample orbits (coarse steps) and add one entity per TLE with SampledPositionProperty so they move in real time.
  React.useEffect(() => {
    if (!isLoaded || !cesiumViewer.current) {
      return;
    }

    const viewer = cesiumViewer.current;
    const Cesium = CesiumJs;

    // Remove previous orbit entities
    orbitEntitiesRef.current.forEach((entity) => {
      viewer.entities.remove(entity);
    });
    orbitEntitiesRef.current = [];

    if (!tleEntries || tleEntries.length === 0) {
      return;
    }

    const now = new Date();
    const startTime = now.getTime();
    const endTime =
      startTime +
      ORBIT_WINDOW_ORBITS * ORBIT_PERIOD_SEC * 1000;

    entityIdToTleRef.current.clear();

    for (let index = 0; index < tleEntries.length; index++) {
      const entry = tleEntries[index];
      const { TLE_LINE1: line1, TLE_LINE2: line2, OBJECT_NAME: name } = entry;
      if (!line1 || !line2) continue;

      const satrec = parseTleToSatrec(line1, line2);
      if (!satrec) continue;

      const property = new Cesium.SampledPositionProperty(
        Cesium.ReferenceFrame.FIXED
      );

      let samplesAdded = 0;
      for (let t = startTime; t <= endTime; t += SAMPLE_STEP_MS) {
        const date = new Date(t);
        const result = propagateSatrecToLatLonAlt(satrec, date);
        if (!result) continue;
        const jd = Cesium.JulianDate.fromDate(date);
        const cartesian = Cesium.Cartesian3.fromDegrees(
          result.lng,
          result.lat,
          result.height * 1000
        );
        property.addSample(jd, cartesian);
        samplesAdded += 1;
      }

      if (samplesAdded === 0) continue;

      const entityId = `sat-${index}`;
      entityIdToTleRef.current.set(entityId, entry);

      const entity = viewer.entities.add({
        id: entityId,
        name: name ?? undefined,
        availability: new Cesium.TimeIntervalCollection([
          new Cesium.TimeInterval({
            start: Cesium.JulianDate.fromDate(new Date(startTime)),
            stop: Cesium.JulianDate.fromDate(new Date(endTime)),
          }),
        ]),
        position: property,
        point: {
          pixelSize: 4,
          color: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          // outlineWidth: 1,
        },
      });
      orbitEntitiesRef.current.push(entity);
    }

    // Drive clock by real time: 1 second UTC = 1 second in the scene
    viewer.clock.startTime = Cesium.JulianDate.fromDate(new Date(startTime));
    viewer.clock.stopTime = Cesium.JulianDate.fromDate(new Date(endTime));
    viewer.clock.currentTime = Cesium.JulianDate.fromDate(now);
    viewer.clock.multiplier = 1;
    viewer.clock.clockStep = Cesium.ClockStep.SYSTEM_CLOCK_MULTIPLIER;
    viewer.clock.shouldAnimate = true;
    // viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP;

    return () => {
      orbitEntitiesRef.current.forEach((entity) => {
        viewer.entities.remove(entity);
      });
      orbitEntitiesRef.current = [];
      entityIdToTleRef.current.clear();
    };
  }, [isLoaded, CesiumJs, tleEntries]);

  // Click handler: pick entity and set selected satellite from context.
  React.useEffect(() => {
    if (!isLoaded || !cesiumViewer.current) return;

    const viewer = cesiumViewer.current;
    const Cesium = CesiumJs;
    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction((movement: { position: { x: number; y: number } }) => {
      const position = new Cesium.Cartesian2(movement.position.x, movement.position.y);
      const picked = viewer.scene.pick(position);
      if (!Cesium.defined(picked) || !picked.id) return;
      const entity = picked.id as Entity;
      const id = typeof entity.id === "string" ? entity.id : undefined;
      if (!id) return;
      const tle = entityIdToTleRef.current.get(id);
      if (tle) setSelectedSatellite(tle);
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      handler.destroy();
    };
  }, [isLoaded, CesiumJs, setSelectedSatellite]);

  // Highlight selected entity (larger, different color); reset others when selection cleared.
  React.useEffect(() => {
    if (!isLoaded || !cesiumViewer.current || !tleEntries?.length) return;

    const Cesium = CesiumJs;
    const entities = orbitEntitiesRef.current;
    const selectedIndex =
      selectedSatellite === null
        ? -1
        : tleEntries.findIndex(
            (e) =>
              e.TLE_LINE1 === selectedSatellite.TLE_LINE1 &&
              e.TLE_LINE2 === selectedSatellite.TLE_LINE2
          );

    entities.forEach((entity, i) => {
      if (!entity.point) return;
      entity.point.pixelSize = new Cesium.ConstantProperty(
        i === selectedIndex ? 8 : 4
      );
      entity.point.color = new Cesium.ConstantProperty(
        i === selectedIndex ? Cesium.Color.CYAN : Cesium.Color.WHITE
      );
    });
  }, [isLoaded, CesiumJs, tleEntries, selectedSatellite]);

  // Expose viewer controls (currently only reset view) via context so UI can trigger them.
  React.useEffect(() => {
    if (!isLoaded || !cesiumViewer.current) {
      return;
    }

    const viewer = cesiumViewer.current;

    setControls({
      resetView: () => {
        viewer.camera.flyHome(1.5);
      },
    });

    return () => {
      setControls({});
    };
  }, [isLoaded, setControls]);

  //NOTE: Examples of typing... See above on "import type"
  const entities: Entity[] = [];
  const julianDate = dateToJulianDate(CesiumJs, new Date());

  return (
    <div
      ref={cesiumContainerRef}
      id="cesium-container"
      style={{ height: "calc(100vh - 56px)", width: "100vw" }}
    />
  );
};

export default CesiumComponent;
