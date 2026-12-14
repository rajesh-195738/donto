const https = require("https");

exports.handler = async (event) => {
  try {
    const field = event.queryStringParameters?.field || "All";

    const FIELD_QUERIES = {
      All: 'dentistry OR dental OR "oral health"',
      Implantology: 'dental implant OR implantology',
      Orthodontics: 'orthodontics OR braces OR aligners',
      Endodontics: 'endodontics OR "root canal"',
      Prosthodontics: 'prosthodontics OR "dental crown" OR dentures',
      Periodontics: 'periodontics OR "gum disease"',
      "Oral Surgery": '"oral surgery" OR maxillofacial',
      "Pediatric Dentistry": '"pediatric dentistry" OR children dental',
      "Dental Research": '"dental research" OR oral health study',
    };

    const query = FIELD_QUERIES[field] || FIELD_QUERIES.All;

    const apiKey = process.env.NEWS_API_KEY;

    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
      query
    )}&language=en&sortBy=publishedAt&pageSize=10&domains=nih.gov,sciencedaily.com,medicalnewstoday.com,dentistryiq.com&apiKey=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to fetch news" }),
    };
  }
};
