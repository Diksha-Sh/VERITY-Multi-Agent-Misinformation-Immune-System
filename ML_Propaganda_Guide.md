# ML Propaganda Classification Setup (For Hackathon)

This guide is specifically for the ML/Python engineer on the team. 
The Web App (React) is already perfectly built and wrapping 3 Groq models + 1 Tavily search. 
We need ONE empty slot filled by **your custom-trained model** so we can show the judges we actually wrote Machine Learning code.

## The Goal
Train a model that takes a string of text (e.g., a tweet or claim) and categorizes it as specifically **using emotional manipulation/propaganda** (e.g., Fear-mongering, False Dichotomy) or clean.

---

## Step 1: Train the Model (Google Colab is fastest)

Do this in a Google Colab notebook (turn on T4 GPU in Runtime Settings).

```python
# 1. Install HuggingFace transformers
!pip install transformers datasets torch textblob

# 2. Grab a super lightweight DistilBert model that's already somewhat trained on sentiment
from transformers import pipeline

# For a hackathon, if you don't have time to fully fine-tune a massive dataset for 2 hours, 
# you can use a zero-shot classifier or an existing propaganda model from Huggingface!
# This is a massive time-saver for a 6-hour hackathon.
ml_model = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

labels_to_check = ["fear mongering", "us versus them framing", "urgent call to panic", "neutral statement"]

text = "The government is trying to poison the water supply to control us, share this before they delete it!"

result = ml_model(text, candidate_labels=labels_to_check)
print(result)
```
*(If you have time to fine-tune your own PyTorch `DistilBERT` on a Kaggle Fake News dataset, do it! If not, using pipeline models like the one above proves the concept).*

---

## Step 2: Wrap the Model in an API (FastAPI)

Once your pipeline works locally, you need to turn your python script into a web server so our React app can hit it!

### 2a. Install requirements
```bash
pip install fastapi "uvicorn[standard]" pydantic pyngrok nest-asyncio
```

### 2b. Write the exact Server (Save as `app.py`)
```python
from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn
from transformers import pipeline
import nest_asyncio
from pyngrok import ngrok

# Initialize FastAPI
app = FastAPI()

# Load the Model (just doing it once on boot up)
classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
propaganda_labels = ["fear mongering", "us versus them framing", "cherry picked statistics", "neutral statement"]

class ClaimInput(BaseModel):
    text: str

@app.post("/analyze_manipulation")
async def analyze(claim: ClaimInput):
    # 1. Run model
    result = classifier(claim.text, candidate_labels=propaganda_labels)
    
    # 2. Get top label and its confidence score
    top_label = result['labels'][0]
    confidence_score = result['scores'][0]
    
    # 3. Calculate a "Trust Score" (100 = clean, 0 = highly manipulative)
    trust_score = 100
    if top_label != "neutral statement":
        trust_score = int((1.0 - confidence_score) * 100) # Invert it so high fear = low trust
    
    # 4. Standardize the response for the React Frontend
    verdict = "Clean"
    if trust_score < 75: verdict = "Mildly Manipulative"
    if trust_score < 50: verdict = "Highly Manipulative"
    
    return {
        "score": trust_score,
        "verdict": verdict,
        "reasoning": f"Model detected {top_label} with {int(confidence_score * 100)}% confidence.",
        "techniques": [top_label] if top_label != "neutral statement" else []
    }

# Run the server on port 8000
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## Step 3: Run it and Expose it to the Internet (Ngrok)

If you are running this in Google Colab, or locally on Windows/Mac, you need a public URL so my React App can talk to it!

1. Go to **[Ngrok.com](https://ngrok.com/)** and sign up for a free account. Get your auth token.
2. In your terminal / Colab:
```bash
ngrok config add-authtoken YOUR_NGROK_TOKEN_HERE
```
3. Run your FastAPI script:
```bash
python app.py
```
4. Open a *second* terminal window and expose port 8000:
```bash
ngrok http 8000
```

Ngrok will spit out a URL like: `https://8a7f-103-99.ngrok-free.app`

## Step 4: The Final Handoff
Send that EXACT `https://.....ngrok-free.app` URL immediately to your Frontend Developer (who is talking to the AI). 

Once I get that link, I will inject it into `agents.js` and **your custom Machine Learning AI will be live inside the Verity Dashboard!**
