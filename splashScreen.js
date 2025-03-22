export function renderSplashScreen(appDiv, newStoryCallback, loadStoryCallback) {
  appDiv.innerHTML = `
    <div class="splash-screen">
      <h1>Narrative Exploration</h1>
      <button id="new-story">New Story</button>
      <button id="load-story">Load Story</button>
      <input type="text" id="story-id-input" placeholder="Enter Story ID" class="hidden">
    </div>
  `;

  const newStoryButton = document.getElementById('new-story');
  const loadStoryButton = document.getElementById('load-story');
  const storyIdInput = document.getElementById('story-id-input');

  newStoryButton.addEventListener('click', newStoryCallback);

  loadStoryButton.addEventListener('click', () => {
    storyIdInput.classList.remove('hidden');
    const storyId = storyIdInput.value;
    if (storyId) {
        loadStoryCallback(storyId);
      } else {
        alert("Please enter a story ID, or leave it blank to show a list.");
        showStoryList(loadStoryCallback); // Call a function to display a list of stories.
      }
  });
}

async function showStoryList(loadStoryCallback) {
  const { getAllStories } = await import('./storyManager.js'); // Import dynamically to avoid circular dependency
  const stories = await getAllStories();

  const storyListDiv = document.createElement('div');
  storyListDiv.innerHTML = '<h3>Available Stories:</h3>';

  if (stories.length === 0) {
    storyListDiv.innerHTML += '<p>No saved stories found.</p>';
  } else {
    const list = document.createElement('ul');
    stories.forEach(story => {
      const listItem = document.createElement('li');
      listItem.textContent = `ID: ${story.id} - ${story.settings.title || 'Untitled'}`; // Show some settings.
      listItem.style.cursor = 'pointer';
      listItem.addEventListener('click', () => {
        loadStoryCallback(story.id);
      });
      list.appendChild(listItem);
    });
    storyListDiv.appendChild(list);
  }

    // Find the appDiv, in a better way.
  const appDiv = document.getElementById('app');
  appDiv.appendChild(storyListDiv);
}

