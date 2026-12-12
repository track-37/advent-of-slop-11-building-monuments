import { createStage } from './scene';
import { buildUI } from './ui';

// The page starts here: a full-viewport stage for the monument and the facts pane beside it.
const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const stageEl = document.createElement('div');
stageEl.id = 'stage';
app.append(stageEl);

const stage = createStage(stageEl);
buildUI(stage);