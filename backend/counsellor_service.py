"""
Nexoria AI Counsellor Service v5
- Calls Gemini REST API directly via httpx (zero SDK dependency conflicts)
- Rule engine gives personalised answers using real student data
- Gemini enhances when API key is set
"""

import httpx
import json
from typing import Dict, List, Tuple
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import settings

GEMINI_REST_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
GEMINI_MODELS = ["gemini-2.0-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash-001", "gemini-1.5-flash"]


async def _call_gemini(short_prompt: str) -> str:
    """Call Gemini REST API with a SHORT prompt to stay within free quota."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return ""

    configured_model = (getattr(settings, "GEMINI_MODEL", "") or "").split(",")[0].strip()
    models_to_try = ([configured_model] + GEMINI_MODELS) if configured_model else GEMINI_MODELS
    seen = set()
    models_to_try = [m for m in models_to_try if m and not (m in seen or seen.add(m))]

    payload = {
        "contents": [{"parts": [{"text": short_prompt}]}],
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 250}
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        for model in models_to_try:
            try:
                url = GEMINI_REST_URL.format(model=model, key=api_key)
                resp = await client.post(url, json=payload)

                if resp.status_code == 200:
                    data = resp.json()
                    text = (data.get("candidates", [{}])[0]
                            .get("content", {})
                            .get("parts", [{}])[0]
                            .get("text", ""))
                    if text and len(text.strip()) > 30:
                        print(f"[Counsellor] Gemini OK via {model}")
                        return text.strip()

                elif resp.status_code in (404, 400):
                    print(f"[Counsellor] {model} not available ({resp.status_code}), trying next...")
                    continue
                elif resp.status_code == 429:
                    print(f"[Counsellor] {model} quota exceeded, trying next...")
                    continue
                else:
                    print(f"[Counsellor] {model} error {resp.status_code}")
                    break

            except Exception as e:
                print(f"[Counsellor] {model} exception: {type(e).__name__}: {e}")
                continue

    return ""


# ── Profile helpers ───────────────────────────────────────────────────────────

def _top_stream(p: Dict) -> Tuple[str, float]:
    a = float(p.get("arts_success") or 0)
    c = float(p.get("commerce_success") or 0)
    s = float(p.get("science_success") or 0)
    if s >= c and s >= a:
        return "Science", s
    if c >= a:
        return "Commerce", c
    return "Arts", a


def _get_mark(marks: Dict, *keys) -> float:
    for key in keys:
        for variant in [key, key.lower(), key.lower().replace(" ", "_"), key.title()]:
            v = marks.get(variant)
            if v is not None:
                try:
                    fv = float(v)
                    if fv > 0:
                        return fv
                except Exception:
                    pass
    return 0.0


def _top_n(marks: Dict, n: int = 3, high: bool = True) -> List[Tuple[str, float]]:
    items = []
    for k, v in marks.items():
        try:
            fv = float(v)
            if fv > 0:
                items.append((k.replace("_", " ").title(), fv))
        except Exception:
            pass
    items.sort(key=lambda x: x[1], reverse=high)
    return items[:n]


def _build_profile_ctx(p: Dict) -> str:
    lines = ["=== STUDENT PROFILE ==="]
    if p.get("name"):               lines.append("Name: " + str(p["name"]))
    if p.get("career_preference"):  lines.append("Chosen Career: " + str(p["career_preference"]))
    if p.get("stream12"):           lines.append("12th Stream: " + str(p["stream12"]))
    if p.get("board10"):            lines.append("10th Board: " + str(p["board10"]))
    if p.get("current_degree"):
        cgpa = " | CGPA: " + str(p["cgpa"]) if p.get("cgpa") else ""
        lines.append("Current Degree: " + str(p["current_degree"]) + cgpa)
    m10 = p.get("tenth_marks") or {}
    if m10:
        lines.append("10th Marks: " + ", ".join(
            str(k).replace("_", " ").title() + "=" + str(v) + "%" for k, v in m10.items() if v))
    m12 = p.get("twelfth_marks") or {}
    if m12:
        lines.append("12th Marks: " + ", ".join(
            str(k).replace("_", " ").title() + "=" + str(v) + "%" for k, v in m12.items() if v))
    arts = p.get("arts_success"); com = p.get("commerce_success"); sci = p.get("science_success")
    if any(v is not None for v in [arts, com, sci]):
        lines.append("Stream Scores — Arts: " + str(round(arts or 0)) + "%, Commerce: " +
                     str(round(com or 0)) + "%, Science: " + str(round(sci or 0)) + "%")
    if p.get("chosen_field_success") is not None:
        lines.append("ANN Career Success (" + str(p.get("career_preference") or "chosen field") +
                     "): " + str(round(p["chosen_field_success"])) + "%")
    ps = p.get("personality_scores") or {}
    if ps:
        lines.append("Personality Overall: " + str(round(ps.get("overall", 0))) + "% | " +
                     " | ".join(str(k) + "=" + str(round(v)) + "%" for k, v in ps.items() if k != "overall" and v))
    bs = p.get("behavioural_scores") or {}
    if bs:
        lines.append("Behavioural Overall: " + str(round(bs.get("overall", 0))) + "% | " +
                     " | ".join(str(k) + "=" + str(round(v)) + "%" for k, v in bs.items() if k != "overall" and v))
    cs = p.get("communication_scores") or {}
    if cs:
        lines.append("Communication Overall: " + str(round(cs.get("overall", 0))) + "%")
    if p.get("health_score") is not None:
        lines.append("Physical Health: " + str(round(p["health_score"])) + "%")
    strengths = p.get("strengths") or []
    if strengths: lines.append("Strengths: " + " | ".join(strengths[:3]))
    weaknesses = p.get("weaknesses") or []
    if weaknesses: lines.append("Weaknesses: " + " | ".join(weaknesses[:3]))
    lines.append("=== END PROFILE ===")
    return "\n".join(lines)


# ── Intent classifier ─────────────────────────────────────────────────────────

def _intent(message: str) -> str:
    msg = message.lower().strip().replace("\\", "").replace("?", "").replace("/", " ")

    if any(w in msg for w in ["best at", "best subject", "good at", "analyse mark",
                                "analyze mark", "my mark", "what am i", "what are my",
                                "strong subject", "top subject", "my strongest", "which subject"]):
        return "marks"

    if any(w in msg for w in ["improve", "improvement", "strategy", "how to increase",
                                "boost", "better my", "increase my score", "weak subject",
                                "score higher", "what should i study", "how can i", "study plan"]):
        return "improve"

    if any(w in msg for w in ["personality", "big five", "openness", "conscientiousness",
                                "extraversion", "agreeableness", "stability", "behavioural",
                                "behaviour", "behavior", "communication skill", "trait",
                                "character", "my personality"]):
        return "personality"

    if any(w in msg for w in ["jee", "iit", "nit", "bits", "neet", "mbbs", "clat", "cat ",
                                "xat", "snap", "mba", "cuet", "nata", "kvpy", "upsc", "mpsc",
                                "entrance exam", "entrance exams", "exams", "which exam",
                                "what exam", "exam for", "exam guide", "exam prep",
                                "competitive exam", "tell me about", "about jee", "about neet",
                                "about clat", "viteee", "bitsat", "mhtcet", "mht cet",
                                "engineering entrance", "medical entrance", "law entrance",
                                "how to crack", "crack jee", "crack neet", "entrance test"]):
        return "exam"

    if any(w in msg for w in ["college", "university", "admission", "cutoff", "fees",
                                "which college", "target college", "apply to", "best college",
                                "iit bombay", "iit delhi", "aiims", "nlsiu"]):
        return "college"

    if any(w in msg for w in ["arts", "commerce", "science", "stream score", "stream analysis",
                                "low in", "why is my", "why did i score", "stream result",
                                "my stream", "score low", "scored low"]):
        return "stream"

    if any(w in msg for w in ["what to do", "next step", "6 month", "plan", "roadmap",
                                "action plan", "timeline", "focus on", "month by month"]):
        return "plan"

    if any(w in msg for w in ["hello", "hi ", "hi!", "hey", "good morning", "namaste",
                                "start", "help me"]):
        return "greeting"

    if any(w in msg for w in ["career", "field", "job", "success", "prediction", "ann",
                                "good fit", "suitable", "right career", "should i", "future",
                                "is engineering", "is medical", "is law", "is my career"]):
        return "career"

    return "general"


# ── Rule engine ───────────────────────────────────────────────────────────────

def _answer(message: str, profile: Dict) -> str:
    intent = _intent(message)
    msg = message.lower()
    career = str(profile.get("career_preference") or "your chosen field")
    success = float(profile.get("chosen_field_success") or 60)
    top_s, top_pct = _top_stream(profile)
    m10 = profile.get("tenth_marks") or {}
    m12 = profile.get("twelfth_marks") or {}
    name_parts = str(profile.get("name") or "").split()
    name = name_parts[0] if name_parts else "there"
    ps = profile.get("personality_scores") or {}
    bs = profile.get("behavioural_scores") or {}

    if intent == "greeting":
        return (
            "Hi " + name + "! I am your Nexoria AI Career Counsellor and I have your complete profile. "
            "Your ANN-predicted success in " + career + " is " + str(round(success)) + "%, "
            "with " + top_s + " as your strongest stream (" + str(round(top_pct)) + "%). "
            "Ask me about entrance exams, colleges, mark analysis, improvement strategies, or career guidance!"
        )

    if intent == "marks":
        best10 = _top_n(m10, 3, True)
        worst10 = _top_n(m10, 2, False)
        best12 = _top_n(m12, 3, True)
        worst12 = _top_n(m12, 2, False)
        if not best10 and not best12:
            return ("I don't have your marks on file yet. Please complete the Academic Records "
                    "section in your dashboard first.")
        parts = []
        if best10:
            s = "Your strongest 10th subject is " + best10[0][0] + " (" + str(round(best10[0][1])) + "%)"
            if len(best10) > 1:
                s += " and " + best10[1][0] + " (" + str(round(best10[1][1])) + "%)"
            parts.append(s + ".")
        if worst10:
            s = "Weakest in 10th: " + worst10[0][0] + " (" + str(round(worst10[0][1])) + "%)"
            if len(worst10) > 1:
                s += " and " + worst10[1][0] + " (" + str(round(worst10[1][1])) + "%)"
            parts.append(s + ".")
        if best12:
            s = "In 12th, best in " + best12[0][0] + " (" + str(round(best12[0][1])) + "%)"
            if len(best12) > 1:
                s += " and " + best12[1][0] + " (" + str(round(best12[1][1])) + "%)"
            parts.append(s + ".")
        if worst12:
            s = "12th subjects needing work: " + worst12[0][0] + " (" + str(round(worst12[0][1])) + "%)"
            if len(worst12) > 1:
                s += " and " + worst12[1][0] + " (" + str(round(worst12[1][1])) + "%)"
            parts.append(s + ".")
        parts.append("ANN shows strongest stream: " + top_s + " (" + str(round(top_pct)) + "%), which "
                     + ("aligns with" if top_s.lower() in career.lower() else "differs from")
                     + " your " + career + " career choice.")
        parts.append("Would you like a specific improvement plan for your weakest subjects?")
        return " ".join(parts)

    if intent == "improve":
        worst12 = _top_n(m12, 2, False)
        worst10 = _top_n(m10, 2, False)
        steps = ["Your current " + career + " success prediction: " + str(round(success)) + "%. Here is how to improve it:"]
        if worst12:
            tip = "NCERT thoroughly first, then past year papers." if top_s == "Science" else "Concept clarity and regular practice tests."
            steps.append("1. Focus on " + worst12[0][0] + " (" + str(round(worst12[0][1])) + "%) - your weakest 12th subject. " + tip)
        if worst10:
            steps.append("2. Strengthen " + worst10[0][0] + " (" + str(round(worst10[0][1])) + "%) from 10th - this affects your base ANN score.")
        con = float(ps.get("Conscientiousness") or 0)
        if con > 0 and con < 65:
            steps.append("3. Build consistency - your Conscientiousness score is " + str(round(con)) + "%. Set a fixed daily study schedule.")
        we = float(bs.get("Work Ethic") or 0)
        if we > 0 and we < 65:
            steps.append("4. Improve work habits - Work Ethic at " + str(round(we)) + "%. Remove distractions and track study hours.")
        steps.append("5. Start entrance exam prep for " + career + " at least 12 months early with regular mock tests.")
        steps.append("Which of these would you like a detailed breakdown for?")
        return "\n\n".join(steps)

    if intent == "exam":
        exam = ""
        for kw in ["jee", "neet", "clat", "cat", "cuet", "nata", "kvpy", "upsc", "bitsat"]:
            if kw in msg:
                exam = kw
                break
        if not exam:
            c_lower = career.lower()
            if "engineer" in c_lower:    exam = "jee"
            elif "doctor" in c_lower or "medical" in c_lower or "pharma" in c_lower: exam = "neet"
            elif "law" in c_lower:       exam = "clat"
            elif "business" in c_lower or "management" in c_lower: exam = "cat"
            elif "architect" in c_lower: exam = "nata"

        m_all = dict(list(m10.items()) + list(m12.items()))

        if "jee" in exam:
            phy = _get_mark(m_all, "physics"); mat = _get_mark(m_all, "mathematics", "maths"); chem = _get_mark(m_all, "chemistry")
            marks_line = ("Your relevant marks - Physics: " + str(round(phy)) + "%, Maths: " + str(round(mat)) + "%, Chemistry: " + str(round(chem)) + "%\n\n") if (phy or mat) else ""
            advice = "Good base - focus on speed and accuracy." if min(phy or 50, mat or 50) >= 65 else "Bring Physics and Maths to 80%+ before targeting top NITs or IITs."
            return ("JEE Main and Advanced Guide:\n\n" + marks_line +
                    "JEE Main: For NITs, IIITs, GFTIs. Need 95-99 percentile for top colleges. Conducted twice a year (January and April). 75 MCQs in Physics, Chemistry, Maths - 3 hours.\n\n"
                    "JEE Advanced: For all 23 IITs. Top 2.5 lakh from JEE Main eligible. IIT Bombay and Delhi need top 500 rank.\n\n"
                    + advice + "\n\nWould you like a month-wise JEE preparation timeline?")

        if "neet" in exam:
            bio = _get_mark(m_all, "biology"); chem = _get_mark(m_all, "chemistry")
            marks_line = ("Your relevant marks - Biology: " + str(round(bio)) + "%, Chemistry: " + str(round(chem)) + "%\n\n") if (bio or chem) else ""
            advice = "Biology base looks workable - consistent daily revision is key." if bio >= 65 else "Biology needs urgent attention - it has 50% weightage in NEET."
            return ("NEET-UG Guide:\n\n" + marks_line +
                    "NEET is the single exam for MBBS, BDS, AYUSH across India. Held once a year in May. Total 720 marks - Biology 360, Chemistry 180, Physics 180.\n\n"
                    "Cutoffs: AIIMS Delhi 650+, Top government colleges 600+, Private colleges 500+.\n\n"
                    "Strategy: NCERT is 80% of NEET. Minimum 3 hours daily on Biology.\n\n"
                    + advice + "\n\nWould you like topic-wise NEET preparation tips?")

        if "clat" in exam:
            arts_score = round(float(profile.get("arts_success") or 33))
            return ("CLAT Guide:\n\n"
                    "CLAT tests English, GK and Current Affairs, Legal Reasoning, Logical Reasoning, Quantitative Techniques. 120 MCQs, conducted each December by Consortium of NLUs.\n\n"
                    "Important: CLAT does NOT test 12th subject marks. Students from any stream can appear.\n\n"
                    "Top NLUs: NLSIU Bangalore (rank under 200), NALSAR Hyderabad (under 500), NLU Delhi (under 300).\n\n"
                    "Preparation: Read The Hindu daily for GK. Practice reasoning from CL or TIME. Take 2 full mocks per week from October onwards.\n\n"
                    "Your Arts stream score is " + str(arts_score) + "%. Are you targeting CLAT as your primary exam?")

        if "cat" in exam:
            com_score = round(float(profile.get("commerce_success") or 33))
            return ("CAT Guide:\n\n"
                    "CAT is conducted by IIMs for MBA admissions. Three sections: Verbal Ability and Reading Comprehension, Data Interpretation and Logical Reasoning, Quantitative Ability. Held in November.\n\n"
                    "Cutoffs: IIM A, B, C need 99+ percentile. IIM L, K, I need 97+. Other top schools accept 90+.\n\n"
                    "Your Commerce stream score is " + str(com_score) + "%. CAT is typically taken after graduation - focus on strong academics now.\n\n"
                    "Would you like to know about undergraduate BBA or BCom programs instead?")

        if "cuet" in exam:
            return ("CUET Guide:\n\n"
                    "CUET is now mandatory for all central universities including Delhi University, BHU, JNU. Conducted by NTA in May. Tests domain subjects from your 12th plus English and General Test.\n\n"
                    "Key point: Your 12th percentage no longer determines DU admission - CUET score does.\n\n"
                    "For your " + (str(profile.get("stream12")) or top_s) + " stream, choose relevant domain subjects. What specific course or college are you targeting?")

        if top_s == "Science":
            exam_list = "JEE Main and Advanced (Engineering), NEET (Medical and Pharmacy), KVPY and IISER AT (Research)"
        elif top_s == "Commerce":
            exam_list = "CAT and XAT (MBA), CUET (central universities), CLAT (Law), IPMAT (IIM BBA)"
        else:
            exam_list = "CLAT (Law), CUET (central universities), NID DAT and NIFT (Design), TISSNET"

        return ("Based on your " + career + " interest and " + top_s + " stream, the most relevant exams are:\n\n"
                + exam_list + "\n\nWhich specific exam would you like a detailed guide for?")

    if intent == "college":
        c_lower = career.lower()
        if "engineer" in c_lower:
            tiers = "Reach: IIT Bombay, IIT Delhi, BITS Pilani\nTarget: NIT Trichy, VIT Vellore, COEP Pune\nSafety: SRM, Amity, local state engineering colleges"
        elif "doctor" in c_lower or "medical" in c_lower:
            tiers = "Reach: AIIMS Delhi, AIIMS Pune\nTarget: KMC Manipal, Grant Medical College Mumbai\nSafety: Private medical colleges via NEET state quota"
        elif "law" in c_lower:
            tiers = "Reach: NLSIU Bangalore, NALSAR Hyderabad\nTarget: Symbiosis Law School Pune, ILS Law College Pune\nSafety: State law colleges via MH-CET Law"
        elif "business" in c_lower or "management" in c_lower:
            tiers = "Reach: IIM Ahmedabad, IIM Bangalore\nTarget: NMIMS Mumbai, SP Jain, SIBM Pune\nSafety: State BBA and BCom colleges"
        elif "pharma" in c_lower:
            tiers = "Reach: JSS College of Pharmacy, Manipal College of Pharmaceutical Sciences\nTarget: Bombay College of Pharmacy\nSafety: State pharmacy colleges via NEET"
        else:
            tiers = "Open the College Recommender in the sidebar for your full personalised list."

        return ("College recommendations for " + career + " (ANN success: " + str(round(success)) + "%):\n\n"
                + tiers + "\n\nOpen the College Recommender in the sidebar for exact cutoffs, fees, and match scores. "
                "Which specific college would you like to know more about?")

    if intent == "stream":
        arts = float(profile.get("arts_success") or 33)
        com = float(profile.get("commerce_success") or 33)
        sci = float(profile.get("science_success") or 34)
        m_all = dict(list(m10.items()) + list(m12.items()))
        sci_subj = [s for s in ["Physics","Chemistry","Mathematics","Biology","Science"] if _get_mark(m_all, s) > 0]
        com_subj = [s for s in ["Accountancy","Economics","Business Studies"] if _get_mark(m_all, s) > 0]
        arts_subj = [s for s in ["History","Geography","Political Science","English","Sociology"] if _get_mark(m_all, s) > 0]
        return ("Your ANN stream scores: Arts " + str(round(arts)) + "%, Commerce " + str(round(com)) + "%, Science " + str(round(sci)) + "%\n\n"
                "These are calculated from your actual subject marks:\n"
                "Science (" + str(round(sci)) + "%) based on: " + (", ".join(sci_subj) if sci_subj else "science-related subjects") + "\n"
                "Commerce (" + str(round(com)) + "%) based on: " + (", ".join(com_subj) if com_subj else "maths and reasoning") + "\n"
                "Arts (" + str(round(arts)) + "%) based on: " + (", ".join(arts_subj) if arts_subj else "language and humanities") + "\n\n"
                "Your " + top_s + " stream is highest because your marks in " + top_s.lower() + "-aligned subjects are strongest. "
                "Would you like to know how to improve your weakest stream score?")

    if intent == "personality":
        if not ps and not bs:
            return ("Your personality and behavioural tests are not completed yet. "
                    "Go to Assessments in your dashboard and complete the Personality Test and Behavioural Profile.")
        parts = []
        if ps:
            scored = [(k, float(v)) for k, v in ps.items() if k != "overall" and v]
            if scored:
                best_dim = max(scored, key=lambda x: x[1])
                worst_dim = min(scored, key=lambda x: x[1])
                parts.append("Personality (Big Five) Overall: " + str(round(ps.get("overall", 0))) + "%. "
                             "Highest: " + best_dim[0] + " (" + str(round(best_dim[1])) + "%). "
                             "Needs work: " + worst_dim[0] + " (" + str(round(worst_dim[1])) + "%).")
        if bs:
            scored = [(k, float(v)) for k, v in bs.items() if k != "overall" and v]
            if scored:
                best_beh = max(scored, key=lambda x: x[1])
                worst_beh = min(scored, key=lambda x: x[1])
                parts.append("Behavioural Overall: " + str(round(bs.get("overall", 0))) + "%. "
                             "Strongest: " + best_beh[0] + " (" + str(round(best_beh[1])) + "%). "
                             "Weakest: " + worst_beh[0] + " (" + str(round(worst_beh[1])) + "%).")
        c_lower = career.lower()
        con = float(ps.get("Conscientiousness") or 0)
        agr = float(ps.get("Agreeableness") or 0)
        ext = float(ps.get("Extraversion") or 0)
        if "engineer" in c_lower and con > 0 and con < 65:
            parts.append("For Engineering, Conscientiousness is critical. Yours is " + str(round(con)) + "% - building study discipline is your top priority.")
        elif "doctor" in c_lower and agr > 0 and agr < 60:
            parts.append("Medicine needs empathy. Agreeableness at " + str(round(agr)) + "% - practise active listening and patient-centred communication.")
        elif "business" in c_lower and ext > 0 and ext < 55:
            parts.append("Business roles need networking confidence. Extraversion at " + str(round(ext)) + "% - start with small group presentations to build up.")
        parts.append("Would you like specific advice on developing your weakest trait for " + career + "?")
        return " ".join(parts)

    if intent == "plan":
        return ("6-Month Action Plan for " + career + ":\n\n"
                "Month 1-2: Identify your target entrance exam. Complete all Nexoria assessments. "
                "Start NCERT revision for weak subjects. Set a fixed 4-hour daily study schedule.\n\n"
                "Month 3-4: Begin mock test practice - one full mock per week. "
                "Track weak topics between mocks and revise them.\n\n"
                "Month 5: Intensive problem-solving - 2 to 3 mocks per week. "
                "Revise key formulae and concepts daily.\n\n"
                "Month 6: Final revision only - no new topics. Accuracy and time management focus. "
                "Register for exams and apply to colleges.\n\n"
                "Would you like this customised for a specific exam like JEE, NEET, or CLAT?")

    if intent == "career":
        c_lower = career.lower()
        m_all = dict(list(m10.items()) + list(m12.items()))
        extra = ""
        if "engineer" in c_lower:
            phy = _get_mark(m_all, "physics"); mat = _get_mark(m_all, "mathematics", "maths")
            if phy or mat:
                extra = " Physics " + str(round(phy)) + "% and Maths " + str(round(mat)) + "% are your core subjects for this path."
        elif "doctor" in c_lower or "medical" in c_lower:
            bio = _get_mark(m_all, "biology"); chem = _get_mark(m_all, "chemistry")
            if bio or chem:
                extra = " Biology " + str(round(bio)) + "% and Chemistry " + str(round(chem)) + "% are critical for NEET."
        label = "strong" if success >= 75 else "moderate" if success >= 55 else "needs work"
        align = "aligns well" if (top_s.lower() in career.lower() or career.lower() in top_s.lower()) else "differs"
        improve_line = ("This is a strong match - keep building with entrance exam preparation."
                        if success >= 70 else "To improve this, focus on weak subjects and relevant entrance exam preparation.")
        return ("Your ANN-predicted success in " + career + " is " + str(round(success)) + "% - rated " + label + "." + extra + "\n\n"
                "Strongest stream: " + top_s + " (" + str(round(top_pct)) + "%), which " + align + " with " + career + ".\n\n"
                + improve_line + "\n\n"
                "Would you like entrance exam guidance for " + career + ", or shall I suggest similar fields that match your scores better?")

    # GENERAL
    msg_lower = message.lower().strip()
    vague = ["what", "tell me", "explain", "more", "ok", "okay", "yes", "no", "sure",
             "i see", "got it", "alright", "and", "so", "then", "continue", "go on",
             "proceed", "next", "k", "hm", "hmm", "cool"]
    if msg_lower in vague:
        return ("Sure! Could you be more specific? Here are some things you can ask:\n\n"
                "- What entrance exams do I need for " + career + "?\n"
                "- Analyse my marks and tell me my strengths\n"
                "- How can I improve my career success score?\n"
                "- Which colleges should I target?\n"
                "- Is " + career + " the right career for me?\n\n"
                "Your ANN success in " + career + " is " + str(round(success)) + "% - what would you like to explore?")

    if "exam" in msg_lower or "test" in msg_lower:
        return _answer("entrance exams for " + career, profile)
    if "college" in msg_lower or "university" in msg_lower:
        return _answer("which college should I target", profile)
    if "mark" in msg_lower or "score" in msg_lower or "percent" in msg_lower:
        return _answer("analyse my marks", profile)
    if "career" in msg_lower or "job" in msg_lower:
        return _answer("is my career a good fit", profile)

    return ("Hi " + name + "! Your ANN-predicted success in " + career + " is " + str(round(success)) + "%, "
            "strongest stream: " + top_s + " (" + str(round(top_pct)) + "%).\n\n"
            "I can help with:\n"
            "- Entrance exams (JEE, NEET, CLAT, CAT, CUET)\n"
            "- Mark analysis and your subject strengths\n"
            "- College recommendations with cutoffs\n"
            "- Career fit and improvement strategy\n"
            "- Personality and behavioural profile insights\n\n"
            "What would you like to explore?")


# ── Main service ──────────────────────────────────────────────────────────────

class CounsellorService:

    async def chat(self, message: str, history: List[Dict], profile: Dict) -> str:
        # Step 1: Always get the rule-based personalised answer
        rule_answer = _answer(message, profile)

        # Step 2: If no API key, return rule answer
        if not (settings.GEMINI_API_KEY or "").strip():
            print("[Counsellor] No GEMINI_API_KEY - using rule engine")
            return rule_answer

        # Step 3: Build SHORT Gemini prompt (keeps token count low for free quota)
        career = profile.get("career_preference") or "chosen field"
        success = round(float(profile.get("chosen_field_success") or 60))
        top_s, top_pct = _top_stream(profile)
        pname = (str(profile.get("name") or "").split() or ["Student"])[0]

        # Keep profile summary to ~100 tokens
        m10 = profile.get("tenth_marks") or {}
        m12 = profile.get("twelfth_marks") or {}
        marks_summary = ""
        if m10:
            top3_10 = sorted([(k,float(v)) for k,v in m10.items() if v], key=lambda x:-x[1])[:3]
            marks_summary += "10th top: " + ", ".join(k.replace("_"," ").title()+"="+str(round(v))+"%" for k,v in top3_10) + ". "
        if m12:
            top3_12 = sorted([(k,float(v)) for k,v in m12.items() if v], key=lambda x:-x[1])[:3]
            marks_summary += "12th top: " + ", ".join(k.replace("_"," ").title()+"="+str(round(v))+"%" for k,v in top3_12) + "."

        short_prompt = (
            "You are a career counsellor. Student: " + pname + ". "
            "Career: " + career + " (ANN success: " + str(success) + "%). "
            "Strongest stream: " + top_s + " (" + str(round(top_pct)) + "%). "
            + marks_summary + " "
            "They asked: \"" + message + "\" "
            "Factual answer: " + rule_answer[:400] + " "
            "Rewrite warmly in 3-4 sentences keeping all numbers. End with one question."
        )

        # Step 4: Try Gemini REST API
        gemini_text = await _call_gemini(short_prompt)
        if gemini_text:
            return gemini_text

        # Step 5: Fall back to rule answer
        print("[Counsellor] Gemini unavailable - returning rule answer")
        return rule_answer


counsellor_service = CounsellorService()