// app/api/ai-generate/route.ts
import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY!,
  timeout: 15000, // 15 second timeout on OpenAI client
});

export async function POST(req: Request) {
  const body = await req.json();
  const { serviceName, currentDescription = "" } = body;

  try {
    console.log("=== AI REQUEST ===");
    console.log("Service:", serviceName);
    console.log("Has current description:", !!currentDescription);

    let aiText = "";

    // Determine if we're generating new or enhancing existing
    const isEnhancement = currentDescription && currentDescription.trim().length > 0;

    console.log("Mode:", isEnhancement ? "Enhancement" : "Generation");

    // Construct the prompt based on whether we have an existing description
    let prompt = "";
    if (isEnhancement) {
      prompt = `Enhance and improve this job description for "${serviceName}".

Current description: "${currentDescription}"

Please provide an improved, more detailed version that:
- Maintains the key points from the current description
- Makes it more professional and comprehensive
- Adds relevant details about the service
- Keeps it concise but informative (3-5 sentences)

Improved description:`;
    } else {
      prompt = `Generate a professional job description for "${serviceName}".

Please write a concise job description that:
- Describes what the service entails
- Highlights key benefits or deliverables
- Sounds professional and trustworthy
- Is 3-5 sentences long

Job description:`;
    }

    console.log("Prompt:", prompt.substring(0, 100) + "...");

    // Use text-only generation (no images)
    const completion = await openai.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
      temperature: 0.7, // Add some creativity but not too much
      max_output_tokens: 200, // Limit response length
    });

    aiText = completion.output_text;

    // Clean up the response
    aiText = aiText
      .replace(/^(Improved description:|Job description:)/i, '') // Remove any prefixes
      .trim();

    console.log("Generated:", aiText.substring(0, 50) + "...");
    console.log("=== END ===");

    return NextResponse.json({ 
      success: true,
      text: aiText 
    });
  } catch (error: any) {
    console.error("AI API Error:", error.message);

    // Return a contextual fallback response
    const fallbackText = serviceName
      ? currentDescription
        ? `${currentDescription} Our certified technicians ensure quality workmanship and customer satisfaction for all ${serviceName} services.`
        : `Professional ${serviceName} service performed by certified technicians with attention to detail and quality workmanship. We ensure customer satisfaction and reliable results for all your needs.`
      : "Professional service with expert technicians ensuring quality results and complete customer satisfaction.";

    return NextResponse.json({
      success: false,
      text: fallbackText,
      note: "AI generation timed out, using fallback description.",
    });
  }
}