/* The camera simulator. Every scene is a stack of 3D-rendered layers with real distances (see src/assets/scenes).
   This is the only file of the engine that the rest of the trainer imports. The engine knows nothing about pages. */

import { loadPictures } from '#assets';
import { REAL_LENSES } from '../content/lenses.js';
import { SCENES } from '../content/scenes.js';
import { blursOf } from './blur.js';
import { DRIVES, bracketed, isDrive, photosOf } from './drive.js';
import { makeSettings, resolveExposure } from './exposure.js';
import { blurScale, focusOf, isTracking, nearLimit, startTracking, subjectOf, toMetres, watchTracking } from './focus.js';
import { cropOf, depthAt, follow, isGone, mainSubject, pictureToView, viewToPicture } from './framing.js';
import { BACKDROP_POWERS, FILMS, LAMP_OFF, LAMP_PLACES, SECOND_POWERS, isLampPlace, isStudio, lightsToMend } from './lamp.js';
import { SIMPLE_LENSES, closestOf, distanceFor, fitsScene, isCloseUp, lensOf, sizeOf, starRaysOf } from './lenses.js';
import { loadedScenes } from './loaded.js';
import { METERS, SPOT_RADIUS, isMeter, spotPoint } from './metering.js';
import { drawPhoto, forgetContext, gl, gpuBusy, histogram, initWebgl, lastFrameTime, loadScene, noWebgl } from './renderer.js';
import { lookAt, notThere, reviewPhoto } from './review.js';
import { APERTURES, ISOS, SHUTTERS, apertureAt, apertureIndex, clamp, isoIndex, shutterIndex } from './scales.js';
import { loadImage } from '../lib/load-image.js';

/* Everything the rest of the trainer may use. */
export const Sim = {
  look: lookAt,
  subject: subjectOf,
  mainSubject: mainSubject,
  starRays: starRaysOf,
  blurScale: blurScale,
  shutters: SHUTTERS,
  apertures: APERTURES,
  isos: ISOS,
  scenes: SCENES,
  simpleLenses: SIMPLE_LENSES,
  realLenses: REAL_LENSES,
  lensOf,
  fitsScene: fitsScene,
  isCloseUp,
  closestOf,
  distanceFor,
  sizeOf,
  nearLimit: nearLimit,
  apertureAt: apertureAt,
  make: makeSettings,
  resolve: resolveExposure,
  meters: METERS,
  isMeter,
  spotPoint,
  spotRadius: SPOT_RADIUS,
  drives: DRIVES,
  isDrive,
  bracketed,
  photosOf,
  lampPlaces: LAMP_PLACES,
  lampOff: LAMP_OFF,
  isLampPlace,
  isStudio,
  lightsToMend,
  secondPowers: SECOND_POWERS,
  backdropPowers: BACKDROP_POWERS,
  films: FILMS,
  isTracking,
  startTracking,
  watchTracking,
  blurs: blursOf,
  focus: focusOf,
  crop: cropOf,
  follow: follow,
  toPicture: viewToPicture,
  toView: pictureToView,
  depthAt,
  toMetres: toMetres,
  load: loadScene,
  draw: drawPhoto,
  pending: gpuBusy,
  frameTime: () => lastFrameTime,
  histogram: histogram,
  review: reviewPhoto,
  isGone,
  notThere,
  pictures: loadPictures,
  image: loadImage,
  shutterIndex: shutterIndex,
  apertureIndex: apertureIndex,
  isoIndex: isoIndex,
  clamp,
  works: () => initWebgl() || !noWebgl,
  isLoaded: id => {
    if (gl && gl.isContextLost()) {
      forgetContext();
    }
    return !!loadedScenes[id];
  }
};
