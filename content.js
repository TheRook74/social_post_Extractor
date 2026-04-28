/**
 * Content Script
 * This runs in the context of the webpage (Twitter or LinkedIn).
 */

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPosts") {
    const posts = extractPosts();
    sendResponse({ posts: posts });
  }
  return true; // Keep the message channel open for async response
});

function extractPosts() {
  const extracted = [];
  const url = window.location.href;

  if (url.includes("twitter.com") || url.includes("x.com")) {
    // Twitter/X selectors
    const tweetElements = document.querySelectorAll('article[data-testid="tweet"] div[data-testid="tweetText"]');
    tweetElements.forEach((el, index) => {
      if (index < 10) {
        extracted.push(el.innerText || el.textContent);
      }
    });
  } else if (url.includes("linkedin.com")) {
    // LinkedIn selectors
    // Common LinkedIn post text selector (Update V2 or similar containers)
    const liElements = document.querySelectorAll('.feed-shared-update-v2__description-wrapper, .update-components-text, .feed-shared-text');
    liElements.forEach((el, index) => {
      if (index < 10) {
        // LinkedIn often has 'see more' buttons, we just grab the text available
        const text = el.innerText || el.textContent;
        if (text.trim()) {
          extracted.push(text.trim());
        }
      }
    });
  }

  // Fallback: If no specific selectors match, try a generic approach for posts
  if (extracted.length === 0) {
    console.log("No specific social media selectors matched, checking generic ones.");
  }

  return extracted;
}
