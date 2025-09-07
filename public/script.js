
document.addEventListener('DOMContentLoaded', () => {
  const scheduleContainer = document.getElementById('schedule-container');
  const searchBar = document.getElementById('search-bar');
  let allTalks = [];

  // Fetch talk data from the backend
  fetch('/api/talks')
    .then(response => response.json())
    .then(data => {
      allTalks = data;
      renderSchedule(allTalks);
    })
    .catch(error => console.error('Error fetching talks:', error));

  // Add event listener for the search bar
  searchBar.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredTalks = allTalks.filter(talk => 
      talk.category.some(cat => cat.toLowerCase().includes(searchTerm))
    );
    renderSchedule(filteredTalks);
  });

  /**
   * Renders the entire schedule based on a list of talks
   * @param {Array} talksToRender - The array of talk objects to render
   */
  function renderSchedule(talksToRender) {
    scheduleContainer.innerHTML = ''; // Clear existing schedule
    const scheduleTime = new Date();
    scheduleTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    let talksRendered = 0;
    allTalks.forEach((talk, index) => {
      // Check if the current talk is in the filtered list
      if (!talksToRender.includes(talk)) {
        return; // Skip if it doesn't match the search
      }

      // Add lunch break after the 3rd talk has been rendered
      if (talksRendered === 3) {
        const lunchStartTime = new Date(scheduleTime.getTime());
        scheduleTime.setHours(scheduleTime.getHours() + 1);
        const lunchEndTime = new Date(scheduleTime.getTime());
        scheduleContainer.appendChild(createBreakElement('Lunch Break', lunchStartTime, lunchEndTime));
      }
      
      // Add transition break before this talk if it's not the very first one
      if (talksRendered > 0) {
         scheduleTime.setMinutes(scheduleTime.getMinutes() + 10);
      }

      const talkStartTime = new Date(scheduleTime.getTime());
      scheduleTime.setHours(scheduleTime.getHours() + 1);
      const talkEndTime = new Date(scheduleTime.getTime());

      scheduleContainer.appendChild(createTalkElement(talk, talkStartTime, talkEndTime));
      talksRendered++;
    });
  }

  /**
   * Creates an HTML element for a single talk
   * @param {Object} talk - The talk object
   * @param {Date} startTime - The start time of the talk
   * @param {Date} endTime - The end time of the talk
   * @returns {HTMLElement} - The created DOM element
   */
  function createTalkElement(talk, startTime, endTime) {
    const item = document.createElement('div');
    item.className = 'schedule-item talk';

    const timeString = `${formatTime(startTime)} - ${formatTime(endTime)}`;
    const categoriesHTML = talk.category.map(cat => `<span class="category-tag">${cat}</span>`).join('');

    item.innerHTML = `
      <div class="time">${timeString}</div>
      <div class="details">
        <h2>${talk.title}</h2>
        <p class="speakers">By: ${talk.speakers.join(', ')}</p>
        <p>${talk.description}</p>
        <div class="categories">${categoriesHTML}</div>
      </div>
    `;
    return item;
  }

  /**
   * Creates an HTML element for a break
   * @param {String} title - The title of the break
   * @param {Date} startTime - The start time of the break
   * @param {Date} endTime - The end time of the break
   * @returns {HTMLElement} - The created DOM element
   */
  function createBreakElement(title, startTime, endTime) {
    const item = document.createElement('div');
    item.className = 'schedule-item break';
    const timeString = `${formatTime(startTime)} - ${formatTime(endTime)}`;
    item.innerHTML = `
      <div class="time">${timeString}</div>
      <div class="details">
        <h2>${title}</h2>
      </div>
    `;
    return item;
  }

  /**
   * Formats a Date object into a HH:MM string
   * @param {Date} date - The date to format
   * @returns {String} - The formatted time string
   */
  function formatTime(date) {
    return date.toTimeString().slice(0, 5);
  }
});
