import { renderSplashScreen } from './splashScreen.js';
import { setupNewStoryForm } from './newStoryForm.js';
import { loadStory, startNewStory } from './storyManager.js';
import { renderStory } from './storyDisplay.js';

const appDiv = document.getElementById('app');

function init() {
  renderSplashScreen(appDiv, () => {
    // New Story callback
    appDiv.innerHTML = '';
    setupNewStoryForm(appDiv, startNewStoryCallback);
  }, (storyId) => {
    // Load Story callback
    loadStory(storyId).then(storyData => {
      if (storyData) {
        appDiv.innerHTML = '';
        renderStory(appDiv, storyData);
      } else {
        alert('Story not found!');
        init(); // Restart to show the splash screen again
      }
    });
  });
}

function startNewStoryCallback(initialSettings) {
    appDiv.innerHTML = '';
    startNewStory(initialSettings).then(storyData => {
        renderStory(appDiv, storyData);
    })
}

init();

