import requests

API_KEY = "8967f1df6c334bf39acc8664cd09ae12"


def verify_hazard_news(hazard, location):

    try:

        query = f"{hazard.replace('_', ' ')} {location}"

        url = (

            f"https://newsapi.org/v2/everything?"

            f"q={query}&"

            f"sortBy=publishedAt&"

            f"language=en&"

            f"apiKey={API_KEY}"
        )

        response = requests.get(url)

        data = response.json()

        articles = data.get("articles", [])

        article_count = len(articles)

        verification_score = min(
            article_count / 10,
            1.0
        )

        return {

            "search_query": query,

            "articles_found": article_count,

            "verification_score": round(
                verification_score,
                2
            ),

            "verified": verification_score > 0.5
        }

    except Exception as e:

        return {

            "error": str(e),

            "verified": False
        }