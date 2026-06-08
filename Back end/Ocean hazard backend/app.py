from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware

from services.predictor import predict_image

app = FastAPI(
    title="Ocean Watch Backend",
    description="AI-based Ocean Hazard Detection System",
    version="1.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "status": "Ocean Watch Backend Running"
    }

@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    location: str = Form(...)
):
    return await predict_image(file, location)