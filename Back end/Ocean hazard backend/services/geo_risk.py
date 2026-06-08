def get_geo_risk_factor(location_type: str):
    risk_map = {
        "coastal": 1.0,
        "river": 0.8,
        "offshore": 0.9,
        "inland": 0.4
    }
    return risk_map.get(location_type.lower(), 0.5)
