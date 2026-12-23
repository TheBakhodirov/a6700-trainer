/* The start of the trainer. */

import './styles/index.css';
import './ui/navigation.js';
import { installOffline } from './lib/install.js';
import { startSync } from './progress/sync.js';
import { route } from './router.js';

route();
startSync();

if (import.meta.env.PROD && import.meta.env.MODE === 'web') {
  installOffline();
}
