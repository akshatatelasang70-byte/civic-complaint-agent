import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, Department, Complaint, DuplicateCheckResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

export async function checkDuplicateComplaint(
  newComplaint: Partial<Complaint>,
  existingComplaints: Complaint[]
): Promise<DuplicateCheckResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are an AI Duplicate Complaint Detector for a Smart City.

Your task is to compare a new civic complaint with a list of existing complaints to determine if it's a duplicate.

Factors to consider:
1. Text Similarity: Do the descriptions describe the same problem? (e.g., "pothole on Main St" vs "big hole in the road on Main St")
2. Proximity: Are the GPS coordinates within a small radius (50-100 meters)?
3. Category: Are they in the same category (pothole, garbage, etc.)?

Return a JSON object with:
- isDuplicate: boolean
- probability: number (0-100)
- linkedComplaintId: string (ID of the most similar existing complaint, if any)
- distance: number (approximate distance in meters, if applicable)
- suggestedAction: "create" (if new issue) or "merge" (if duplicate)
- reasoning: Short explanation of why it's a duplicate or not.

Be precise. If the location is within 50m and the category is the same, it's almost certainly a duplicate.`;

  // Filter existing complaints by category and proximity
  const candidateComplaints = existingComplaints.filter(c => {
    // Only compare complaints from the same category
    if (c.category !== newComplaint.category) return false;
    
    // Only compare active complaints (not resolved)
    if (c.status === 'Resolved') return false;

    if (!c.location || !newComplaint.location) return true; // Keep if location unknown for AI to decide
    
    const distance = calculateDistance(
      c.location.lat, c.location.lng,
      newComplaint.location.lat, newComplaint.location.lng
    );
    
    return distance < 200; // Within 200m for AI consideration
  }).map(c => ({
    ...c,
    distance: newComplaint.location ? calculateDistance(
      c.location!.lat, c.location!.lng,
      newComplaint.location.lat, newComplaint.location.lng
    ) : 0
  })).sort((a, b) => a.distance - b.distance).slice(0, 3); // Top 3 closest

  if (candidateComplaints.length === 0) {
    return {
      isDuplicate: false,
      probability: 0,
      suggestedAction: 'create',
      reasoning: "No similar complaints found in the immediate vicinity."
    };
  }

  const prompt = `
New Complaint:
- Description: ${newComplaint.content}
- Category: ${newComplaint.category}
- Summary: ${newComplaint.summary}
- Location: ${newComplaint.location?.lat}, ${newComplaint.location?.lng}

Existing Candidates:
${candidateComplaints.map(c => `- ID: ${c.id}, Description: ${c.content}, Summary: ${c.summary}, Category: ${c.category}, Distance: ${Math.round(c.distance)}m away`).join('\n')}

Analyze if the new complaint is a duplicate of any existing one. Focus on location proximity and semantic similarity.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isDuplicate: { type: Type.BOOLEAN },
          probability: { type: Type.NUMBER },
          linkedComplaintId: { type: Type.STRING },
          distance: { type: Type.NUMBER },
          suggestedAction: { type: Type.STRING, enum: ["create", "merge"] },
          reasoning: { type: Type.STRING }
        },
        required: ["isDuplicate", "probability", "suggestedAction", "reasoning"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as DuplicateCheckResult;
  } catch (e) {
    console.error("Failed to parse duplicate detection response", e);
    return {
      isDuplicate: false,
      probability: 0,
      suggestedAction: 'create',
      reasoning: "Error during duplicate detection."
    };
  }
}

export async function analyzeComplaint(
  text?: string,
  imageBuffer?: string,
  audioBuffer?: string,
  mimeType?: string
): Promise<AIAnalysisResult> {
  // Use gemini-3-flash-preview for all analysis tasks
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are an AI Civic Complaint Analyzer.

Your task is to analyze the citizen input (text, image, or audio) and determine if it represents a civic problem.

Step 1: Identify objects in the input (especially if it's an image).
Step 2: Check if the input contains one of the following civic issues:
- pothole
- garbage overflow
- broken streetlight
- water leakage
- drainage blockage
- road damage
- public property damage
- traffic signal issue
- illegal dumping

Step 3: If the input matches a civic issue:
- Set isCivicIssue to true.
- Identify the problem category.
- Provide a description of the issue.
- Determine the severity level (Low, Medium, High).
- Suggest the municipal department from this list: ${Object.values(Department).join(", ")}.
- Provide a suggested complaint statement (summary).
- Provide a suggested municipal solution.

Step 4: If the input is NOT related to civic problems:
- Set isCivicIssue to false.
- Set rejectionMessage to: "The uploaded image does not appear to represent a civic issue. Please upload a relevant image such as pothole, garbage overflow, broken streetlight, or water leakage."

Be strict in verification.
Do not generate complaints for unrelated content.
Return JSON.`;

  const parts: any[] = [];
  if (text) parts.push({ text: `Citizen Text: ${text}` });
  
  if (imageBuffer && mimeType?.startsWith('image/')) {
    parts.push({
      inlineData: {
        data: imageBuffer.split(',')[1] || imageBuffer,
        mimeType: mimeType
      }
    });
  }

  if (audioBuffer && mimeType?.startsWith('audio/')) {
    parts.push({
      inlineData: {
        data: audioBuffer.split(',')[1] || audioBuffer,
        mimeType: mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isCivicIssue: { type: Type.BOOLEAN, description: "Whether the input represents a valid civic issue" },
          rejectionMessage: { type: Type.STRING, description: "Message to show if not a civic issue" },
          problemDetected: { type: Type.STRING, description: "The specific problem identified" },
          category: { type: Type.STRING, description: "The category of the issue" },
          summary: { type: Type.STRING, description: "A suggested complaint statement" },
          department: { 
            type: Type.STRING,
            enum: Object.values(Department),
            description: "The responsible municipal department"
          },
          priority: { 
            type: Type.STRING,
            enum: ["low", "medium", "high"],
            description: "Severity Level"
          },
          solution: { type: Type.STRING, description: "Proposed municipal solution" },
          reasoning: { type: Type.STRING, description: "Reasoning for the analysis" }
        },
        required: ["isCivicIssue", "category", "summary", "department", "priority", "solution", "reasoning"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as AIAnalysisResult;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("AI Analysis failed.");
  }
}
