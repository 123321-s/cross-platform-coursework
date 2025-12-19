const API_KEY = "abd881e27c7743c585ffa60abb2a8b2c";
const BASE_URL = "https://newsapi.org/v2";

export async function getTopNews(category = "general") {
  try {
    const url = `${BASE_URL}/top-headlines?country=us&category=${category}&apiKey=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "ok" && data.articles) {
      return data.articles.filter((article) => article.urlToImage);
    } else {
      console.warn("API Error:", data);
      return [];
    }
  } catch (error) {
    console.error("Network Error:", error);
    return [];
  }
}
