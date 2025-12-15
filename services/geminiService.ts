
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

export const analyzeReport = async (pdfBase64: string, modelName: string): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [
    {
      inlineData: {
        mimeType: 'application/pdf',
        data: pdfBase64
      }
    },
    {
      text: `
    You are a Senior Insurance Fraud Investigator. Analyze this PDF document of an AOE/COE (Arising Out of Employment / Course of Employment) investigation report.
    You have in-depth knowledge of:

    - California Department of Industrial Relations (DIR) regulations,
    - California Labor Code (LAB),
    - California Business & Professions Code (BPC),
    - ACOEM Practice Guidelines,
    - ODG by MCG Health.

    Step 1. **Fraud Indicators:** Identify standard fraud indicators including, but not limited to:
    - Contradictory statements between claimant, employer, and witnesses.
    - Suspicious timing (e.g., Monday morning report of Friday injury).
    - Disgruntled employee history or recent disciplinary action.
    - Lack of witnesses in a populated area.
    - Inconsistent medical history vs claimed injury.
    - Delayed reporting without valid reason.
    - Vagueness in description of the incident.
    - Unverified statements
    - Missing information
    - Red flags indicative of fraud
    - Misrepresentation
    - Statutory violations under California law

    Step 2. **References:** For every "description" of a potential fraud indicator, attempt to locate all relevant citations from the authoritative sources below:

    - California DIR regulations
    - California Labor Code (LAB)
    - California Business & Professions Code (BPC)
    - ODG by MCG Health
    - ACOEM Practice Guidelines

    Insert five new fields immediately below the description for each relevant finding:
    a. "dir_reference": The exact California DIR citation, or "" if not found.
    b. "lab_reference": The exact California Labor Code citation, or "" if not found.
    c. "bpc_reference": The exact California Business & Professions Code citation, or "" if not found.
    d. "odg_reference": The exact ODG citation, or "" if not found.
    e. "acoem_reference": The exact ACOEM citation, or "" if not found.

    1. Do not leave references empty unless absolutely no guidance exists.
    2. Use all available knowledge to match descriptions to authoritative sources, including implied references based on California regulations, Labor Code provisions, ODG guidelines, and ACOEM best practices.
    3. Ensure references are accurate and authoritative, reflecting actual statutes or guidelines.
    4. Each "description" may include multiple fraud indicators, and all applicable references must be included.

    Step 3. **Claim Info:** Extract the following:
    - "claimant_name": The Injured Worker's name
    - "claim_number": The Insurance Claim Number

    Step 4. **Output Format:** Return a detailed risk analysis **strictly in JSON**. Each finding should include a "description" and the five reference fields.  

    **Rules:**

    - Be factual, neutral, and precise.  
    - Only rely on the PDF content and the authoritative sources above.  
    - Avoid speculation or legal advice.  
    - Include multiple fraud indicators per observation if applicable.
    `}
  ];

  const response = await ai.models.generateContent({
    model: modelName,
    contents: {
      parts: parts
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          claimantName: { type: Type.STRING, description: "The name of the claimant or injured worker." },
          claimNumber: { type: Type.STRING, description: "The insurance claim number identified in the report." },
          riskScore: { type: Type.NUMBER, description: "A score from 0 to 100 indicating fraud probability." },
          riskLabel: { type: Type.STRING, enum: ["LOW RISK", "MODERATE RISK", "HIGH RISK", "CRITICAL RISK"] },
          summary: { type: Type.STRING, description: "A professional executive summary of the findings." },
          flags: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                dir_reference: { type: Type.STRING},
                lab_reference: { type: Type.STRING},
                bpc_reference: { type: Type.STRING},
                odg_reference: { type: Type.STRING},
                acoem_reference: { type: Type.STRING},
                severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
                category: { type: Type.STRING, description: "E.g., 'Timing', 'Medical', 'Inconsistency'" },
                pageReferences: { type: Type.ARRAY, items: { type: Type.NUMBER } }
              },
              required: ["title", "description", "severity", "category"]
            }
          },
          recommendedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["riskScore", "riskLabel", "summary", "flags", "recommendedActions"]
      },
      temperature: 0, // deterministic output
      topP: 1         // full probability mass considered
    }
  });

  if (!response.text) {
    throw new Error("No response from AI");
  }

  return JSON.parse(response.text) as AnalysisResult;
};
