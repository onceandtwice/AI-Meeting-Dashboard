"""Google Gemini AI service for meeting summarization."""
import os
import json
from google import genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

class AIService:
    """Service for AI-powered meeting summarization using Google Gemini."""
    
    def __init__(self):
        """Initialize the AI service with Gemini model."""
        if not GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY environment variable is not set")
        
        # Use Gemini Pro model
        self.client = genai.Client(api_key=GEMINI_API_KEY)
    
    def summarize_meeting(self, raw_notes: str) -> dict:
        """
        Summarize meeting notes and extract key information.
        
        Args:
            raw_notes: Raw meeting notes text
            
        Returns:
            Dictionary with 'summary', 'action_items', and 'key_decisions'
        """
        prompt = f"""Analyze the following meeting notes and provide a structured summary.

Meeting Notes:
{raw_notes}

Please provide a JSON response with the following structure:
{{
    "summary": "A concise summary of the meeting (2-3 paragraphs)",
    "action_items": ["Action item 1", "Action item 2", ...],
    "key_decisions": ["Decision 1", "Decision 2", ...]
}}

Guidelines:
- The summary should capture the main topics, discussions, and outcomes
- Action items should be specific, actionable tasks with clear owners if mentioned
- Key decisions should highlight important choices, agreements, or conclusions made
- If no action items or decisions are found, return empty arrays
- Return ONLY valid JSON, no additional text or markdown formatting

JSON Response:"""

        try:
            response = self.client.models.generate_content(model="gemini-3-flash-preview", contents=prompt)
            print("GEMINI RAW RESPONSE:", response.text)
            response_text = response.text.strip()
            
            # Clean up the response - remove markdown code blocks if present
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.startswith("```"):
                response_text = response_text[3:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            response_text = response_text.strip()
            
            # Parse JSON response
            result = json.loads(response_text)
            
            # Validate and ensure all required fields exist
            return {
                "summary": result.get("summary", ""),
                "action_items": result.get("action_items", []),
                "key_decisions": result.get("key_decisions", [])
            }
            
        except json.JSONDecodeError as e:
            # If JSON parsing fails, try to extract information manually
            # or return a basic summary
            return {
                "summary": f"Error parsing AI response. Raw response: {response.text[:500]}",
                "action_items": [],
                "key_decisions": []
            }
        except Exception as e:
            raise Exception(f"Error calling Gemini API: {str(e)}")


# Singleton instance
_ai_service = None


def get_ai_service() -> AIService:
    """Get or create the AI service instance."""
    global _ai_service
    if _ai_service is None:
        _ai_service = AIService()
    return _ai_service

