from fastapi import FastAPI, HTTPException, Query
import requests
from bs4 import BeautifulSoup
from markdownify import markdownify as md
import uvicorn

app = FastAPI(
    title="AI Agent Scraper API",
    description="Converts messy websites into clean, token-efficient Markdown text for AI agents.",
    version="1.0.0"
)

# Standard user-agent to prevent basic bot-blocking
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
}

@app.get("/convert")
async def convert_url(url: str = Query(..., description="The URL of the website to convert to Markdown")):
    try:
        # 1. Fetch content
        response = requests.get(url, headers=HEADERS, timeout=10)
        response.raise_for_status()
        
        # 2. Parse and Clean HTML
        soup = BeautifulSoup(response.text, "html.parser")
        
        # Remove unnecessary tags that waste AI tokens
        for tag in soup(["script", "style", "nav", "footer", "header"]):
            tag.decompose()
            
        # 3. Convert to Markdown (stripping images as requested)
        # Markdownify settings to exclude tags
        markdown_text = md(str(soup), strip=['img', 'video', 'audio', 'script', 'style'])
        
        return {
            "status": "success",
            "source_url": url,
            "markdown_text": markdown_text.strip()
        }
        
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=400, detail=f"Failed to reach URL: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
