"""
CropGuard AI - Riko Agricultural AI Assistant Service
Provides context-aware agronomic decision support in English, Tamil, and Telugu.
"""
from typing import Dict, Any, List, Optional
from backend.app.services.disease_database_service import get_disease_info
from backend.app.services.crop_suitability_service import evaluate_crop_suitability
from backend.app.services.weather_service import get_environmental_weather_risk

RIKO_SUGGESTIONS = {
    "en": [
        "How do I treat Tomato Early Blight?",
        "What is the environmental disease risk today?",
        "How much Copper Oxychloride do I need for 1.5 acres?",
        "Which crops are suitable for current soil conditions?",
    ],
    "ta": [
        "தக்காளி ஆரம்ப கருகல் நோயை எப்படி குணப்படுத்துவது?",
        "இன்றைய வானிலை நோய் அபாயம் என்ன?",
        "1.5 ஏக்கருக்கு எவ்வளவு காப்பர் ஆக்சிகுளோரைடு தேவை?",
        "தற்போதைய மண் ஈரப்பதத்திற்கு ஏற்ற பயிர்கள் எவை?",
    ],
    "te": [
        "టొమాటో ముందస్తు తెగులును ఎలా నివారించాలి?",
        "ఈరోజు వాతావరణ వ్యాధి ప్రమాదం ఏమిటి?",
        "1.5 ఎకరాలకు ఎంత కాపర్ ఆక్సిక్లోరైడ్ అవసరం?",
        "ప్రస్తుత నేల తేమకు ఏ పంటలు అనుకూలం?",
    ]
}


def process_riko_query(
    query: str,
    lang: str = "en",
    context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Processes user queries and returns Riko's intelligent agricultural response.
    """
    q_lower = query.lower()
    lang_code = lang.lower() if lang in ["en", "ta", "te"] else "en"

    # Context values or defaults
    crop = context.get("crop", "Tomato") if context else "Tomato"
    disease = context.get("disease", "Early Blight") if context else "Early Blight"
    location = context.get("location", "Ranipet, Tamil Nadu") if context else "Ranipet, Tamil Nadu"

    # 1. Disease Diagnosis & Treatment Queries
    if any(k in q_lower for k in ["treat", "disease", "blight", "spot", "fungus", "குணப்படுத்த", "நோய்", "தெகுலு"]):
        info = get_disease_info(disease)
        if lang_code == "ta":
            reply = (
                f"🌱 **Riko உதவியாளர்**: {crop} - {disease}க்கான பாதுகாப்பு வழிமுறைகள்:\n\n"
                f"• **அறிகுறிகள்**: {info.get('symptoms', 'இலைகளில் பழுப்பு புள்ளிகள், மஞ்சள் விளிம்புகள்')}\n"
                f"• **உடனடி நடவடிக்கை**: பாதிக்கப்பட்ட கீழ் இலைகளை வெட்டி அகற்றவும்.\n"
                f"• **பரிந்துரைக்கப்பட்ட மருந்து**: காப்பர் ஆக்சிகுளோரைடு (2.5g/லிட்டர்) அல்லது ட்ரைக்கோடெர்மா விரிடி (5ml/லிட்டர்) மாலை வேளையில் தெளிக்கவும்.\n"
                f"• **பாதுகாப்பு**: மருந்து தெளிப்பதற்கு முன் லேபிள் அளவை சரிபார்க்கவும்."
            )
        elif lang_code == "te":
            reply = (
                f"🌱 **Riko సహాయకుడు**: {crop} - {disease} నివారణ మార్గదర్శి:\n\n"
                f"• **లక్షణాలు**: {info.get('symptoms', 'ఆకులపై గోధుమ రంగు మచ్చలు')}\n"
                f"• **తక్షణ చర్య**: సోకిన ఆకులను కత్తిరించి నాశనం చేయండి.\n"
                f"• **సిఫార్సు చేసిన మందు**: కాపర్ ఆక్సిక్లోరైడ్ (2.5g/లీటరు) లేదా వేప నూనె (5ml/లీటరు) పిచికారీ చేయండి.\n"
                f"• **రక్షణ**: మందుల పరిమాణాన్ని అధికారిక లేబుల్ ఆధారంగా లెక్కించండి."
            )
        else:
            reply = (
                f"🌱 **Riko Assistant**: Here is the management protocol for **{crop} — {disease}**:\n\n"
                f"• **Symptoms**: {info.get('symptoms', 'Concentric brown rings with yellow chlorotic halos on mature lower leaves.')}\n"
                f"• **Immediate Action**: Prune severely infected foliage and isolate the plot to reduce airborne spore count.\n"
                f"• **Approved Treatment**: Spray **Copper Oxychloride 50% WP** @ 2.5 g/L or organic **Trichoderma viride** (5 ml/L).\n"
                f"• **Safety Note**: Always use our Treatment Calculator to compute accurate label doses for your exact acreage."
            )

    # 2. Weather & Disease Risk Queries
    elif any(k in q_lower for k in ["weather", "humidity", "rain", "risk", "வானிலை", "ஈரப்பதம்", "వాతావరణం"]):
        weather = get_environmental_weather_risk(crop, disease)
        temp_c = weather.get("temperature_celsius", 29)
        hum_pct = weather.get("humidity_percent", 78)
        if lang_code == "ta":
            reply = (
                f"🌤️ **Riko உதவியாளர்**: {location} பகுதிக்கான தற்போதைய வானிலை அபாயம்:\n\n"
                f"• **வெப்பநிலை**: {weather['temperature_c']}°C | **ஈரப்பதம்**: {weather['humidity_pct']}%\n"
                f"• **அபாய நிலை**: மிதமான பூஞ்சை நோய் அபாயம் (Moderate Fungal Risk)\n"
                f"• **ஆலோசனை**: இலைகள் மீது அதிக நீர் தேங்குவதை தவிர்க்க தெளிப்பு நீர்ப்பாசனத்தை மாலை வேளையில் தவிர்க்கவும்."
            )
        elif lang_code == "te":
            reply = (
                f"🌤️ **Riko సహాయకుడు**: {location} ప్రాంత ప్రస్తుత వాతావరణ నివేదిక:\n\n"
                f"• **ఉష్ణోగ్రత**: {weather['temperature_c']}°C | **తేమ**: {weather['humidity_pct']}%\n"
                f"• **ప్రమాద స్థాయి**: మధ్యస్థ శిలీంధ్ర ప్రమాదం (Moderate Fungal Risk)\n"
                f"• **సలహా**: సాయంత్రం వేళల్లో ఆకులపై నీరు నిలవకుండా చూడండి."
            )
        else:
            reply = (
                f"🌤️ **Riko Assistant**: Current Environmental Risk for **{location}**:\n\n"
                f"• **Temperature**: {weather['temperature_c']}°C | **Humidity**: {weather['humidity_pct']}%\n"
                f"• **Risk Assessment**: High ambient humidity (72%) encourages spore germination.\n"
                f"• **Recommendation**: Avoid overhead sprinkler irrigation during high humidity hours to keep foliage dry."
            )

    # 3. Area-Based Dosage & Calculation Queries
    elif any(k in q_lower for k in ["acre", "dose", "hectare", "calculate", "ஏக்கர்", "அளவு", "ఎకరాలు", "పరిమాణం"]):
        if lang_code == "ta":
            reply = (
                f"🧮 **Riko உதவியாளர்**: பரப்பளவு அடிப்படையிலான மருந்து கணக்கீடு:\n\n"
                f"• **சூத்திரம்**: தேவையான அளவு = பரப்பளவு (ஏக்கர்) × அங்கீகரிக்கப்பட்ட லேபிள் அளவு\n"
                f"• **எடுத்துக்காட்டு**: 1.5 ஏக்கர் தக்காளிக்கு காப்பர் ஆக்சிகுளோரைடு (500g/ஏக்கர்) = **750 கிராம்** தேவைப்படும்.\n"
                f"• **துல்லியமான கணக்கீடு பெற**: எங்கள் 'Treatment Planner' பக்கத்தைப் பயன்படுத்தவும்."
            )
        elif lang_code == "te":
            reply = (
                f"🧮 **Riko సహాయకుడు**: వైశాల్య ఆధారిత మందుల గణన:\n\n"
                f"• **సూత్రం**: అవసరమైన పరిమాణం = వైశాల్యం (ఎకరాలు) × లేబుల్ పరిమాణం\n"
                f"• **ఉదాహరణ**: 1.5 ఎకరాల టొమాటోకు కాపర్ ఆక్సిక్లోరైడ్ (500గ్రా/ఎకరం) = **750 గ్రాములు** అవసరం.\n"
                f"• **ఖచ్చితమైన గణన కోసం**: 'Treatment Planner' విభాగం చూడండి."
            )
        else:
            reply = (
                f"🧮 **Riko Assistant**: Safe Area-Based Dosage Calculation:\n\n"
                f"• **Formula**: `Required Quantity = Selected Area (Acres/Hectares) × Label Rate`\n"
                f"• **Example**: For **1.5 Acres** of Tomato at approved label rate of 500 g/Acre = **750 grams** total product.\n"
                f"• **Chemical Safety**: Always verify label rates on official product packaging before application."
            )

    # 4. Suitable Crops Queries
    elif any(k in q_lower for k in ["crop", "suitable", "soil", "moisture", "பயிர்", "மண்", "పంట"]):
        crops_list = evaluate_crop_suitability(29.0, 72.0, 24.0)
        top_crops = ", ".join([c["crop"] for c in crops_list[:3]])
        if lang_code == "ta":
            reply = (
                f"🌾 **Riko உதவியாளர்**: தற்போதைய மண் ஈரப்பதம் (24%) மற்றும் வானிலைக்கு ஏற்ற சிறந்த பயிர்கள்:\n\n"
                f"• **பரிந்துரைக்கப்படும் பயிர்கள்**: **{top_crops}**\n"
                f"• **காரணம்**: உகந்த வெப்பநிலை வரம்பு மற்றும் நல்ல நீர் வடிதிறன் கொண்ட மண்."
            )
        elif lang_code == "te":
            reply = (
                f"🌾 **Riko సహాయకుడు**: ప్రస్తుత నేల తేమ (24%) మరియు వాతావరణానికి అనుకూలమైన పంటలు:\n\n"
                f"• **సిఫార్సు చేసిన పంటలు**: **{top_crops}**\n"
                f"• **కారణం**: అనుకూల ఉష్ణోగ్రత మరియు మంచి నీటి పారుదల నేల."
            )
        else:
            reply = (
                f"🌾 **Riko Assistant**: Top Suitable Crops for Current Conditions:\n\n"
                f"• **Top Recommendations**: **{top_crops}**\n"
                f"• **Rationale**: High match with ambient temperature (29°C) and optimal soil moisture retention (24%)."
            )

    # 5. Default General Agronomic Greeting & Help
    else:
        if lang_code == "ta":
            reply = (
                f"👋 **வணக்கம்! நான் Riko, உங்கள் CropGuard AI வேளாண்மை உதவியாளர்.**\n\n"
                f"நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?\n"
                f"• பயிர் நோய் கண்டறிதல் & சிகிச்சை\n"
                f"• 5 நாள் வானிலை அபாய முன்னறிவிப்பு\n"
                f"• பரப்பளவு மருந்து அளவீட்டு கணக்கீடு\n"
                f"• ஏற்ற பயிர் பரிந்துரைகள்"
            )
        elif lang_code == "te":
            reply = (
                f"👋 **నమస్కారం! నేను Riko, మీ CropGuard AI వ్యవసాయ సహాయకుడిని.**\n\n"
                f"నేను మీకు ఎలా సహాయం చేయగలను?\n"
                f"• పంట వ్యాధి నిర్ధారణ & నివారణ\n"
                f"• 5 రోజుల వాతావరణ ప్రమాద అంచనా\n"
                f"• ఎకరాల ఆధారిత మందుల గణన\n"
                f"• అనుకూల పంటల సిఫార్సులు"
            )
        else:
            reply = (
                f"👋 **Hello! I am Riko, your CropGuard AI Agricultural Assistant.**\n\n"
                f"How can I help you today?\n"
                f"• 🌿 **Disease Diagnosis**: Ask about symptoms, treatment, or prunings.\n"
                f"• 🌤️ **Environmental Risk**: Ask about weather impact & 5-day forecasts.\n"
                f"• 🧮 **Dosage Calculator**: Calculate safe chemical doses per acre.\n"
                f"• 🌾 **Crop Suitability**: Discover best crops for your soil & region."
            )

    return {
        "reply": reply,
        "language": lang_code,
        "suggestions": RIKO_SUGGESTIONS.get(lang_code, RIKO_SUGGESTIONS["en"]),
    }
