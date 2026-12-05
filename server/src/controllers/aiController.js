const { GoogleGenerativeAI } = require('@google/generative-ai');
const dbService = require('../utils/dbService');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// POST /api/ai/recommend
async function recommendRestaurants(req, res) {
  try {
    const { prompt, cuisine, location, partySize, preferences } = req.body;

    // 1. Fetch all active restaurants
    const restaurants = await dbService.getAllRestaurants({ status: 'active' });

    // 2. Attach table capacities summary to each restaurant
    const restaurantsWithCapacity = await Promise.all(
      restaurants.map(async (r) => {
        const rTables = await dbService.getTablesByRestaurant(r._id);
        const maxCapacity = rTables.length > 0 ? Math.max(...rTables.map(t => t.capacity)) : 0;
        const availableTableSizes = [...new Set(rTables.map(t => t.capacity))].sort((a, b) => a - b);

        return {
          id: r._id.toString(),
          name: r.name,
          cuisine: Array.isArray(r.cuisine) ? r.cuisine.join(', ') : r.cuisine,
          city: r.city,
          address: r.address,
          description: r.description,
          openingHours: `${r.openingTime} - ${r.closingTime}`,
          maxCapacity,
          tableCapacities: availableTableSizes,
          imageUrl: r.imageUrl
        };
      })
    );

    const userQuery = prompt || [
      cuisine ? `Cuisine: ${cuisine}` : '',
      location ? `Location: ${location}` : '',
      partySize ? `Party of ${partySize}` : '',
      preferences ? `Preferences: ${preferences}` : ''
    ].filter(Boolean).join('. ');

    if (!userQuery) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a prompt or preferences (cuisine, location, party size).'
      });
    }

    // If Gemini API Key is available, use Gemini Generative AI
    if (GEMINI_API_KEY && GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY') {
      try {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-lite-latest' });

        const systemPrompt = `
You are the AI Restaurant Recommendation Assistant for a multi-restaurant table booking platform.
Your job is to recommend the best matching restaurants from our database based on user requests (cuisine, location, party size, dietary preferences, vibe).

CRITICAL RULE FROM SYSTEM SPECIFICATION:
You MUST NOT create or confirm bookings directly under any circumstances!
Always advise the user to browse the restaurant details and reserve an available table on our platform.

AVAILABLE RESTAURANTS IN OUR MONGODB DATABASE:
${JSON.stringify(restaurantsWithCapacity, null, 2)}

USER REQUEST:
"${userQuery}"

PARTY SIZE FILTER:
${partySize ? `Ensure recommended restaurants have tables with capacity >= ${partySize}.` : 'Any party size.'}

RESPONSE FORMAT:
Return a valid JSON object strictly formatted as:
{
  "reply": "Your friendly, insightful conversational recommendation explaining why these match the user's taste and group size.",
  "recommendedRestaurantIds": ["id1", "id2"],
  "tips": "Tips such as recommended dining times or table types."
}
Do NOT include markdown backticks around the json if possible, or provide standard parseable JSON.
`;

        const result = await model.generateContent(systemPrompt);
        const responseText = result.response.text();

        let parsed = null;
        try {
          const jsonMatch = responseText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
          }
        } catch (parseErr) {
          console.warn('[Gemini AI Parse Warning]', parseErr.message);
        }

        if (parsed && Array.isArray(parsed.recommendedRestaurantIds)) {
          const matchedRestaurants = restaurantsWithCapacity.filter(r =>
            parsed.recommendedRestaurantIds.includes(r.id)
          );

          return res.status(200).json({
            success: true,
            isAiLive: true,
            reply: parsed.reply,
            tips: parsed.tips || '',
            recommendations: matchedRestaurants
          });
        }

        return res.status(200).json({
          success: true,
          isAiLive: true,
          reply: responseText,
          recommendations: filterHeuristic(restaurantsWithCapacity, userQuery, partySize)
        });
      } catch (geminiError) {
        console.warn('[Gemini API Call Warning - Falling back to heuristic engine]:', geminiError.message);
      }
    }

    // Heuristic Fallback Engine
    const matches = filterHeuristic(restaurantsWithCapacity, userQuery, partySize);
    const reply = `Here are our top recommended restaurants matching "${userQuery}". You can click any restaurant to check live table availability and reserve your table! (Note: Live Gemini API key can be set in .env)`;

    return res.status(200).json({
      success: true,
      isAiLive: false,
      reply,
      recommendations: matches
    });
  } catch (err) {
    console.error('[AI Recommendation Error]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate recommendations.',
      error: err.message
    });
  }
}

function filterHeuristic(restaurants, query, partySize) {
  const q = query.toLowerCase();
  const reqParty = Number(partySize) || 0;

  return restaurants
    .filter(r => {
      if (reqParty > 0 && r.maxCapacity < reqParty) {
        return false;
      }
      const text = `${r.name} ${r.cuisine} ${r.city} ${r.description} ${r.address}`.toLowerCase();
      const tokens = q.split(/[\s,]+/).filter(t => t.length > 2);
      if (tokens.length === 0) return true;
      return tokens.some(token => text.includes(token));
    })
    .slice(0, 4);
}

module.exports = {
  recommendRestaurants
};
