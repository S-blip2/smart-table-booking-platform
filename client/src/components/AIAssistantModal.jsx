import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  Sparkles,
  X,
  Send,
  Users,
  MapPin,
  Utensils,
  ArrowRight,
  Info,
  Clock
} from 'lucide-react';

export default function AIAssistantModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [cuisine, setCuisine] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState([
    {
      role: 'assistant',
      text: "Welcome to TableSpot. I am your personal Gemini dining concierge. Describe your desired cuisine, group size, preferred atmosphere, or location, and I will recommend our finest matching tables.",
      recommendations: []
    }
  ]);

  if (!isOpen) return null;

  const quickPrompts = [
    'Artisanal handmade pasta & wine in DHA',
    'Romantic sunset rooftop grill for 2',
    'Fresh sushi & Japanese robata lounge',
    'Vibrant Mexican cantina for a group of 6'
  ];

  const handleSend = async (customPrompt = null) => {
    const queryText = customPrompt || prompt;
    if (!queryText.trim() && !cuisine && !location) return;

    const userMessage = {
      role: 'user',
      text: queryText || `Looking for ${cuisine || 'haute cuisine'} in ${location || 'Karachi'} for ${partySize} guests.`
    };

    setConversation((prev) => [...prev, userMessage]);
    setPrompt('');
    setLoading(true);

    try {
      const res = await api.post('/ai/recommend', {
        prompt: queryText,
        partySize: Number(partySize) || undefined,
        cuisine: cuisine || undefined,
        location: location || undefined
      });

      if (res.data.success) {
        setConversation((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: res.data.reply,
            tips: res.data.tips,
            isAiLive: res.data.isAiLive,
            recommendations: res.data.recommendations || []
          }
        ]);
      }
    } catch (err) {
      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: "I am having difficulty accessing recommendations at the moment. Please feel free to explore our curated restaurant catalog directly.",
          recommendations: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRestaurant = (id) => {
    onClose();
    navigate(`/restaurants/${id}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-eggplant-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-beige-200 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-eggplant-950 via-eggplant-800 to-eggplant-900 text-beige-100 flex items-center justify-between border-b border-eggplant-700">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-beige-100/15 backdrop-blur-md flex items-center justify-center border border-beige-100/20">
              <Sparkles className="w-5 h-5 text-champagne-300 animate-pulse" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl flex items-center space-x-2">
                <span>Gemini Dining Concierge</span>
                <span className="text-[9px] bg-beige-100/20 text-beige-100 px-2.5 py-0.5 rounded-full font-sans font-semibold uppercase tracking-widest">
                  Haute AI
                </span>
              </h3>
              <p className="text-xs text-beige-200/80 font-light mt-0.5">
                Bespoke dining curation and personalized table recommendations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-beige-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Advisory Notice */}
        <div className="bg-beige-100 border-b border-beige-200/80 px-5 py-2.5 flex items-center space-x-2 text-xs text-eggplant-950">
          <Info className="w-4 h-4 text-eggplant-700 shrink-0" />
          <span>
            <strong>Concierge Advisory:</strong> The assistant curates suggestions based on seating capacity and cuisine. Direct reservations are confirmed through each restaurant's real-time table selector.
          </span>
        </div>

        {/* Conversation Stream */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4 bg-beige-50">
          {conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-eggplant-800 text-beige-100 shadow-md rounded-tr-none'
                    : 'bg-white text-eggplant-950 border border-beige-200 shadow-xs rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.tips && (
                  <p className="mt-2.5 text-xs text-eggplant-800 bg-beige-100 p-2.5 rounded-xl border border-beige-200 italic">
                    ✦ {msg.tips}
                  </p>
                )}

                {/* Recommended Restaurant Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#8C725C]">
                      Curated Recommendations:
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {msg.recommendations.map((rest) => (
                        <div
                          key={rest.id}
                          className="bg-beige-50 hover:bg-white p-3.5 rounded-2xl border border-beige-200 hover:border-eggplant-400 transition-all flex items-center justify-between group shadow-2xs"
                        >
                          <div className="flex items-center space-x-3.5 min-w-0">
                            {rest.imageUrl && (
                              <img
                                src={rest.imageUrl}
                                alt={rest.name}
                                className="w-13 h-13 rounded-xl object-cover shrink-0 border border-beige-200"
                              />
                            )}
                            <div className="min-w-0">
                              <h4 className="font-serif font-bold text-eggplant-950 text-base truncate group-hover:text-eggplant-700 transition-colors">
                                {rest.name}
                              </h4>
                              <div className="flex items-center space-x-2 text-xs text-stone-500 mt-0.5">
                                <span className="text-eggplant-700 font-semibold truncate">{rest.cuisine}</span>
                                <span>•</span>
                                <span className="truncate">{rest.city}</span>
                              </div>
                              <div className="text-[11px] text-stone-400 flex items-center space-x-2 mt-1">
                                <span className="flex items-center"><Users className="w-3 h-3 mr-1 text-eggplant-700" /> Max {rest.maxCapacity || 'N/A'} guests</span>
                                <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-eggplant-700" /> {rest.openingHours}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleSelectRestaurant(rest.id)}
                            className="shrink-0 ml-3 px-3.5 py-2 rounded-xl bg-eggplant-800 text-beige-100 hover:bg-eggplant-900 text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all group-hover:translate-x-0.5"
                          >
                            <span>Reserve</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-beige-200 rounded-2xl rounded-tl-none p-4 shadow-xs flex items-center space-x-2 text-xs text-eggplant-800">
                <Sparkles className="w-4 h-4 text-eggplant-600 animate-spin" />
                <span>The Concierge is analyzing curated cuisines and live table capacity...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-5 py-2.5 bg-beige-100/90 border-t border-beige-200 flex items-center space-x-2 overflow-x-auto text-xs">
          <span className="text-stone-500 font-semibold shrink-0 flex items-center">
            <Sparkles className="w-3 h-3 mr-1 text-eggplant-600" /> Prompts:
          </span>
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(qp)}
              disabled={loading}
              className="shrink-0 px-3 py-1 rounded-full bg-white hover:bg-beige-50 text-eggplant-900 hover:text-eggplant-950 border border-beige-300 font-medium transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar with Party Filter */}
        <div className="p-4 bg-white border-t border-beige-200 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center space-x-1.5 bg-beige-100 rounded-xl px-3 py-2 text-xs text-eggplant-900 shrink-0 border border-beige-200">
              <Users className="w-3.5 h-3.5 text-eggplant-700" />
              <span className="font-medium">Guests:</span>
              <select
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="bg-transparent font-bold text-eggplant-950 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 relative">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
                placeholder="Ask the Concierge: e.g. romantic candlelit dinner with outdoor terrace..."
                disabled={loading}
                className="w-full pl-3.5 pr-11 py-2.5 text-xs rounded-xl border border-beige-300 focus:outline-none focus:ring-2 focus:ring-eggplant-600 focus:border-transparent bg-beige-50/50"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !prompt.trim()}
                className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-eggplant-800 text-beige-100 hover:bg-eggplant-900 disabled:opacity-40 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
