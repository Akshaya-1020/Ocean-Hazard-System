import tensorflow as tf
import numpy as np
from PIL import Image
from io import BytesIO

from services.geo_risk import get_geo_risk_factor
from services.database import save_prediction
from services.news_service import verify_hazard_news
from services.weather_service import verify_weather_conditions
# Load trained model
model = tf.keras.models.load_model(
    "model/ocean_hazard_v2.keras"
)

# Hazard class labels
class_names = [
    "cyclone",
    "heavy_rainfall",
    "oilspill"
]


async def predict_image(file, location):

    # -----------------------------
    # Read uploaded image
    # -----------------------------
    image_bytes = await file.read()

    # Open image
    img = Image.open(
        BytesIO(image_bytes)
    ).convert("RGB")

    # Resize image
    img = img.resize((224, 224))

    # Convert image to array
    img_array = np.array(img) / 255.0

    # Add batch dimension
    img_array = np.expand_dims(
        img_array,
        axis=0
    )

    # -----------------------------
    # Model Prediction
    # -----------------------------
    preds = model.predict(img_array)

    idx = int(np.argmax(preds))

    hazard = class_names[idx]

    ai_confidence = float(np.max(preds))

    # -----------------------------
    # Location
    # -----------------------------
    location_type = location

    # -----------------------------
    # Geo Risk Calculation
    # -----------------------------
    geo_factor = get_geo_risk_factor(
        location_type
    )

    # Final Risk Score
    final_risk = ai_confidence * geo_factor

    # -----------------------------
    # Risk Level Classification
    # -----------------------------
    if final_risk >= 0.8:

        risk_level = "High"

    elif final_risk >= 0.5:

        risk_level = "Medium"

    else:

        risk_level = "Low"

    # -----------------------------
    # Suggested Actions
    # -----------------------------
    suggested_actions = {

        "cyclone":
        "Evacuate coastal regions and follow emergency alerts.",

        "heavy_rainfall":
        "Avoid flood-prone areas and monitor weather updates.",

        "oilspill":
        "Restrict marine activities and begin containment procedures."
    }

    action = suggested_actions.get(

        hazard,

        "Follow safety precautions."
    )

    # -----------------------------
    # News Verification
    # -----------------------------
    news_result = verify_hazard_news(

        hazard,

        location
    )
    weather_result = verify_weather_conditions(
    hazard,
    location
    )
    # -----------------------------
    # Save Prediction to Database
    # -----------------------------
    save_prediction(

        hazard,

        ai_confidence,

        location_type,

        geo_factor,

        final_risk
    )

    # -----------------------------
    # Final API Response
    # -----------------------------
    return {

        "hazard_type": hazard,

        "ai_confidence": round(
            ai_confidence,
            3
        ),

        "location": location,

        "geo_risk_factor": round(
            geo_factor,
            2
        ),

        "final_risk_score": round(
            final_risk,
            3
        ),

        "risk_level": risk_level,

        "suggested_action": action,

        "news_verification": news_result,
        
        "weather_verification": weather_result
    }