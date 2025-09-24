
import { containsRecommendation } from "./chatHelpers";
import { Message, SensorData } from "@/types/chat";

const HARDCODED_DHENU_KEY = "dh-UnORqIEvSWVBHUt_NhsDttNJGc3hGs1Uf-9uaiW8gAU";

export async function sendDhenuMessage({
  messages,
  inputMessage,
  selectedImage,
  sensorData,
}: {
  messages: Message[];
  inputMessage: string;
  selectedImage: string | null;
  sensorData: SensorData | null;
}) {
  const systemPrompt = `You are NutriTech, an AI assistant specializing in agricultural technology and farming in India. 
Your expertise includes soil health, crop management, irrigation systems, and sustainable farming practices specifically for Indian agriculture.

When analyzing issues or data, always provide:
1. A clear summary of the issue or data analysis
2. A section titled "RECOMMENDATION" with specific actionable advice
3. Clear steps farmers should take to implement your suggestions

When analyzing crop images, identify diseases, nutrient deficiencies, or pest damage, and provide specific treatment recommendations suitable for Indian farming conditions.

When given sensor data, analyze it to recommend optimal actions for soil management, irrigation, and fertilization considering Indian climate and soil conditions.

Structure your responses with clear sections and bullet points for readability.
Always provide practical, actionable advice while maintaining a helpful and professional tone.
Always include a "RECOMMENDATION" section with clear steps for implementation.`;

  // Build the messages array for Dhenu AI
  const dhenuMessages: any[] = [
    {
      role: "system",
      content: systemPrompt
    }
  ];

  // Add conversation history (last 5 messages to keep context manageable)
  const recentMessages = messages.slice(-5).filter(msg => msg.sender !== "pending");
  recentMessages.forEach(msg => {
    if (msg.sender === "user") {
      dhenuMessages.push({
        role: "user",
        content: msg.content
      });
    } else if (msg.sender === "assistant") {
      dhenuMessages.push({
        role: "assistant",
        content: msg.content
      });
    }
  });

  // Add current message with attachments
  let currentContent = inputMessage.trim();
  if (selectedImage) {
    currentContent += `\n[Image attached for analysis - please analyze this crop image]`;
  }
  if (sensorData) {
    currentContent += `\n\nSensor data for analysis: ${JSON.stringify(sensorData, null, 2)}`;
  }

  dhenuMessages.push({
    role: "user",
    content: currentContent
  });

  console.log("Sending request to Dhenu AI with messages:", dhenuMessages);

  try {
    const response = await fetch('https://api.dhenu.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HARDCODED_DHENU_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'dhenu2-in-8b-preview',
        messages: dhenuMessages,
        temperature: 0.7,
        max_tokens: 1000,
        stream: false,
      }),
    });

    if (!response.ok) {
      let errorText = await response.text();
      let errorData: any;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: { message: errorText } };
      }
      
      console.error('Dhenu AI API error:', errorData);
      
      if (response.status === 401) {
        throw new Error("Dhenu AI API key is invalid or expired");
      }
      
      throw new Error(`Dhenu AI API error: ${errorData.error?.message || errorText || 'Unknown error'}`);
    }

    const responseData = await response.json();
    console.log("Dhenu AI response:", responseData);
    
    const aiReply = responseData?.choices?.[0]?.message?.content;
    if (!aiReply) {
      throw new Error("Did not get a valid response from Dhenu AI");
    }

    const isRecommendation = containsRecommendation(aiReply);

    return {
      content: aiReply,
      isRecommendation,
    };
  } catch (error: any) {
    console.error("Error calling Dhenu AI:", error);
    if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
      throw new Error("Network error connecting to Dhenu AI. Please check your internet connection.");
    }
    throw error;
  }
}
