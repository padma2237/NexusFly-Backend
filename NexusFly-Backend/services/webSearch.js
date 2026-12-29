const { tavily } = require("@tavily/core");

const tvly = tavily({
  apiKey: process.env.TAVILY_API_KEY,
});

async function searchWeb(query, options = {}) {
  const {
    topic = "general",
    timeRange,
  } = options;

  const searchOptions = {
    searchDepth: "basic",
    maxResults: 5,
    includeAnswer: true,
    topic,
  };

  if (timeRange) {
    searchOptions.timeRange = timeRange;
  }

  const response = await tvly.search(
    query,
    searchOptions
  );

  return response;
}

module.exports = { searchWeb };