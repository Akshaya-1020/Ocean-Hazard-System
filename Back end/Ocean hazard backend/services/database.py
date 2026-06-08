import pyodbc

def get_connection():
    return pyodbc.connect(
        "DRIVER={ODBC Driver 17 for SQL Server};"
        "SERVER=localhost\\SQLEXPRESS;"
        "DATABASE=HazardDB;"
        "Trusted_Connection=yes;"
    )

def save_prediction(hazard, ai_confidence, location_type, geo_factor, final_risk):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO predictions
        (hazard_type, ai_confidence, location_type, geo_risk_factor, final_risk_score)
        VALUES (?, ?, ?, ?, ?)
    """, hazard, ai_confidence, location_type, geo_factor, final_risk)

    conn.commit()
    conn.close()
