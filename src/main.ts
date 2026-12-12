import { createStage } from './scene';

// The page starts here: a full-viewport stage for the monument.
const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const stage = document.createElement('div');
stage.id = 'stage';
app.append(stage);

createStage(stage);