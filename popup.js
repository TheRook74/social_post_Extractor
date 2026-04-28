document.addEventListener('DOMContentLoaded', () => {
  const extractBtn = document.getElementById('extractBtn');
  const resultsDiv = document.getElementById('results');
  const statusDiv = document.getElementById('status');

  extractBtn.addEventListener('click', async () => {
    resultsDiv.innerHTML = '';
    statusDiv.textContent = 'Extracting...';

    // Get the current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
      statusDiv.textContent = 'Error: No active tab found.';
      return;
    }

    // Check if we are on supported pages
    if (!tab.url.match(/twitter\.com|x\.com|linkedin\.com/)) {
      statusDiv.textContent = 'Please navigate to Twitter/X or LinkedIn to use this extension.';
      return;
    }

    // Send message to content script
    try {
      chrome.tabs.sendMessage(tab.id, { action: "getPosts" }, (response) => {
        if (chrome.runtime.lastError) {
          statusDiv.textContent = 'Try refreshing the page and try again.';
          console.error(chrome.runtime.lastError);
          return;
        }

        if (response && response.posts) {
          if (response.posts.length === 0) {
            statusDiv.textContent = 'No posts found on this page.';
          } else {
            statusDiv.textContent = `Extracted ${response.posts.length} posts.`;
            displayResults(response.posts);
          }
        }
      });
    } catch (err) {
      statusDiv.textContent = 'An error occurred while communicating with the page.';
      console.error(err);
    }
  });

  function displayResults(posts) {
    posts.forEach((post, index) => {
      const card = document.createElement('div');
      card.className = 'post-card';

      const text = document.createElement('div');
      text.className = 'post-text';
      text.textContent = post;

      const footer = document.createElement('div');
      footer.className = 'char-count';
      
      const indexSpan = document.createElement('span');
      indexSpan.textContent = `Post #${index + 1}`;
      
      const countSpan = document.createElement('span');
      countSpan.textContent = `${post.length} characters`;

      footer.appendChild(indexSpan);
      footer.appendChild(countSpan);
      card.appendChild(text);
      card.appendChild(footer);
      resultsDiv.appendChild(card);
    });
  }
});
