import Dexie from 'dexie';

const db = new Dexie('NarrativeDatabase');
db.version(1).stores({
  stories: '++id, settings, pages, characters, locations, events',
});

export async function startNewStory(initialSettings) {
  const storyId = await db.stories.add({
    settings: initialSettings,
    pages: [],
    characters: [],
    locations: [],
    events: [],
  });
  return loadStory(storyId);
}

export async function loadStory(storyId) {
  const story = await db.stories.get(parseInt(storyId)); //cast to int
  return story;
}

export async function saveStory(storyData) {
    await db.stories.put(storyData);
}

export async function getAllStories() {
    return await db.stories.toArray();
}


export async function generateNextPage(storyData) {
    const lastPage = storyData.pages[storyData.pages.length - 1];
    const prompt = createPrompt(storyData, lastPage);

    const completion = await websim.chat.completions.create({
      messages: [
        {
            role: "system",
            content: "You are a master storyteller. Create the next page of this story, using details from the initial setup and previous pages. Focus on moving the plot forward and showing the story rather than telling. Don't be afraid to be dramatic."
        },
        {
            role: "user",
            content: prompt
        }
      ],
    });

    const newPage = {
        id: storyData.pages.length + 1,
        content: completion.content,
    };
  
    // Update characters, events, and locations based on the new page
    const updatedStoryData = await updateStoryData(storyData, newPage);

    updatedStoryData.pages.push(newPage);

    await saveStory(updatedStoryData);

    return updatedStoryData;
}

function createPrompt(storyData, lastPage) {
    let prompt = `Initial Story Setting: ${storyData.settings.setting}\n`;
    prompt += `Initial Characters: ${storyData.settings.characters}\n\n`;

    if (lastPage) {
        prompt += `Previous Page:\n${lastPage.content}\n\n`;
    }

    prompt += "Characters:\n";
    storyData.characters.forEach(char => {
        prompt += `- ${char.name}: ${char.description}\n`;
    });

    prompt += "\nLocations:\n";
     storyData.locations.forEach(loc => {
        prompt += `- ${loc.name}: ${loc.description}\n`;
    });

    prompt += "\nEvents:\n";
    storyData.events.forEach(event => {
        prompt += `- ${event.description}\n`
    });


    prompt += "\nWrite the next page of the story:"
    return prompt;
}

async function updateStoryData(storyData, newPage) {
  // Extract character, location, and event details using AI
    const completion = await websim.chat.completions.create({
    messages: [
        {
        role: "system",
        content: `Analyze the following page content and extract information.
Respond with JSON in the following format, and no other text:

{
    characters: [
        {
            name: string;
            description: string; // brief description
            status: string; // current status, one word, present, absent, injured, dead
        }
    ];
    locations: [
        {
            name: string;
            description: string;
        }
    ];
    events: [
        {
        description: string;
        }
    ];
}

`,
        },
        {
        role: "user",
        content: newPage.content,
        },
    ],
    json: true,
    });

    const result = JSON.parse(completion.content);

    // upsert characters
    if(result.characters) {
        result.characters.forEach(newChar => {
            const existingCharIndex = storyData.characters.findIndex(c => c.name === newChar.name);
            if(existingCharIndex > -1) {
                // merge the new data.
                storyData.characters[existingCharIndex] = {
                    ...storyData.characters[existingCharIndex],
                    ...newChar
                }
            } else {
                storyData.characters.push(newChar);
            }
        })
    }

    // upsert locations
    if(result.locations) {
        result.locations.forEach(newLoc => {
            const existingLocIndex = storyData.locations.findIndex(c => c.name === newLoc.name);
            if(existingLocIndex > -1) {
                // merge the new data.
                storyData.locations[existingLocIndex] = {
                    ...storyData.locations[existingLocIndex],
                    ...newLoc
                }
            } else {
                storyData.locations.push(newLoc);
            }
        })
    }

    // append events
    if(result.events) {
        storyData.events.push(...result.events);
    }

    return storyData;
}

