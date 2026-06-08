import requests

API_KEY = "e947ed4580aa4e269ff164338262105"


def verify_weather_conditions(hazard, location):

    try:

        url = (

            f"http://api.weatherapi.com/v1/current.json?"

            f"key={API_KEY}&"

            f"q={location}"
        )

        response = requests.get(url)

        data = response.json()

        # -----------------------------
        # Check API response
        # -----------------------------
        if "current" not in data:

            return {

                "error": data.get(
                    "error",
                    {}
                ).get(
                    "message",
                    "Weather data unavailable"
                ),

                "weather_verified": False
            }

        # -----------------------------
        # Weather details
        # -----------------------------
        current = data["current"]

        condition = current["condition"]["text"]

        temperature = current["temp_c"]

        humidity = current["humidity"]

        wind_speed = current["wind_kph"]

        rainfall = current.get("precip_mm", 0)

        # -----------------------------
        # Verification Logic
        # -----------------------------
        verified = False

        if hazard == "cyclone":

            if wind_speed > 40:

                verified = True

        elif hazard == "heavy_rainfall":

            if rainfall > 5:

                verified = True

        elif hazard == "oilspill":

            verified = False

        # -----------------------------
        # Final Response
        # -----------------------------
        return {

            "condition": condition,

            "temperature_c": temperature,

            "humidity": humidity,

            "wind_speed_kph": wind_speed,

            "rainfall_mm": rainfall,

            "weather_verified": verified
        }

    except Exception as e:

        return {

            "error": str(e),

            "weather_verified": False
        }