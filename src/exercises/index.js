/* Every exercise a lesson can use: { w: 'name' }. Each is name(host, card, done) and may return a function that stops it. */

import { bodyExercise, fnExercise, setupExercise } from './a6700.js';
import { irisExercise } from './aperture-blades.js';
import { blurquizExercise } from './blur-quiz.js';
import { camExercise } from './camera.js';
import { cropExercise } from './crop-factor.js';
import { dofExercise } from './depth-of-field.js';
import { editExercise } from './editing.js';
import { exportsExercise } from './export.js';
import { flashExercise } from './flash.js';
import { focalExercise } from './focal-length.js';
import { afdemoExercise } from './focus-modes.js';
import { frameExercise } from './framing.js';
import { halfpressExercise } from './half-press.js';
import { lightExercise } from './lamp.js';
import { orderExercise } from './order.js';
import { keysExercise } from './own-buttons.js';
import { rescueExercise } from './raw-rescue.js';
import { dustExercise } from './sensor-dust.js';
import { timeExercise } from './time-of-day.js';
import { uprightExercise } from './upright.js';
import { videoExercise } from './video.js';

/* Every exercise a lesson can use: {w: 'name'}. Each is name(host, card, done) and may return a function that stops it. */
export const EXERCISES = {
  cam: camExercise,
  crop: cropExercise,
  iris: irisExercise,
  dof: dofExercise,
  afdemo: afdemoExercise,
  blurquiz: blurquizExercise,
  light: lightExercise,
  time: timeExercise,
  focal: focalExercise,
  rescue: rescueExercise,
  frame: frameExercise,
  body: bodyExercise,
  fn: fnExercise,
  setup: setupExercise,
  halfpress: halfpressExercise,
  order: orderExercise,
  video: videoExercise,
  keys: keysExercise,
  flash: flashExercise,
  edit: editExercise,
  exports: exportsExercise,
  dust: dustExercise,
  upright: uprightExercise
};
