export function setupNewStoryForm(appDiv, startNewStoryCallback) {
  appDiv.innerHTML = `
    <div class="new-story-form">
      <h2>New Story Settings</h2>
      <input type="text" id="story-title" placeholder="Story Title">
      <textarea id="story-setting" placeholder="Initial Setting (e.g., 'A dark and stormy night...')"></textarea>
      <textarea id="story-characters" placeholder="Characters (e.g., 'Alice, a curious girl; Bob, a mysterious stranger')"></textarea>
      <button id="start-story">Start Story</button>
    </div>
  `;

  const startStoryButton = document.getElementById('start-story');

  startStoryButton.addEventListener('click', () => {
    const title = document.getElementById('story-title').value;
    const setting = document.getElementById('story-setting').value;
    const characters = document.getElementById('story-characters').value;

    const initialSettings = {
      title,
      setting,
      characters,
    };

    startNewStoryCallback(initialSettings);
  });
}

