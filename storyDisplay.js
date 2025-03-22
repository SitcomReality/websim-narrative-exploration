import { generateNextPage } from './storyManager.js';
import { saveStory } from './storyManager.js';

export function renderStory(appDiv, storyData) {
  appDiv.innerHTML = `
    <div class="story-display">
      <h2>${storyData.settings.title}</h2>
      <div id="story-content"></div>
      <button id="next-page">Next Page</button>
      <button id="save-story">Save Story</button>
      <button id="reset">Reset</button>
    </div>
  `;

    const storyContentDiv = document.getElementById('story-content');
    const sidebar = createSidebar(storyData);
    appDiv.appendChild(sidebar);

    renderPages(storyContentDiv, storyData);

    document.getElementById('next-page').addEventListener('click', async () => {
        const updatedStoryData = await generateNextPage(storyData);
        storyData = updatedStoryData;
        renderPages(storyContentDiv, updatedStoryData);
        updateSidebar(sidebar, updatedStoryData);
    });

    document.getElementById('save-story').addEventListener('click', async () => {
      await saveStory(storyData);
      alert("Story Saved!");
    });
    document.getElementById('reset').addEventListener('click', () => {
        localStorage.clear();
        window.location.reload();
    });
}

function renderPages(storyContentDiv, storyData) {
    storyContentDiv.innerHTML = ''; // Clear existing pages
    storyData.pages.forEach(page => {
        const pageDiv = document.createElement('div');
        pageDiv.classList.add('page');
        pageDiv.innerHTML = `<p>${page.content}</p>`;
        storyContentDiv.appendChild(pageDiv);
    });
}

function createSidebar(storyData) {
    const sidebar = document.createElement('div');
    sidebar.classList.add('sidebar');

    const charactersSection = document.createElement('div');
    charactersSection.classList.add('sidebar-section');
    charactersSection.innerHTML = '<h3>Characters</h3>';
    const charactersList = document.createElement('ul');
        charactersSection.appendChild(charactersList);

    const locationsSection = document.createElement('div');
    locationsSection.classList.add('sidebar-section');
    locationsSection.innerHTML = '<h3>Locations</h3>';
        const locationsList = document.createElement('ul');
        locationsSection.appendChild(locationsList);


    const eventsSection = document.createElement('div');
    eventsSection.classList.add('sidebar-section');
    eventsSection.innerHTML = '<h3>Events</h3>';
    const eventsList = document.createElement('ul');
    eventsSection.appendChild(eventsList);

    sidebar.appendChild(charactersSection);
    sidebar.appendChild(locationsSection);
    sidebar.appendChild(eventsSection);


    updateSidebar(sidebar, storyData); // Initial population

    return sidebar;
}

function updateSidebar(sidebar, storyData) {
    const charactersList = sidebar.querySelector('.sidebar-section:nth-child(1) ul');
    const locationsList = sidebar.querySelector('.sidebar-section:nth-child(2) ul');
    const eventsList = sidebar.querySelector('.sidebar-section:nth-child(3) ul');

    charactersList.innerHTML = '';
    storyData.characters.forEach(char => {
        const listItem = document.createElement('li');
        listItem.textContent = `${char.name} - ${char.status}`;
        charactersList.appendChild(listItem);
    });

    locationsList.innerHTML = '';
    storyData.locations.forEach(loc => {
        const listItem = document.createElement('li');
        listItem.textContent = loc.name;
        locationsList.appendChild(listItem);

    });
        eventsList.innerHTML = '';
    storyData.events.forEach(event => {
        const listItem = document.createElement('li');
        listItem.textContent = event.description;
        eventsList.appendChild(listItem);
    });

}

