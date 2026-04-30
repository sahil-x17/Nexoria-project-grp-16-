import numpy as np
import tensorflow as tf
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import json
from typing import Dict, List, Any
import google.generativeai as genai
import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

CAREER_LIST = [
    "Engineering","Doctor/Medical","Pharmacy","Business/Management",
    "Arts/Humanities","Science/Research","Commerce/Finance",
    "Teaching/Education","Law","Architecture","Design/Creative","Government Service"
]

# Stream weights [arts%, commerce%, science%] per career
CAREER_STREAM_WEIGHTS = {
    "Engineering":         [0.10, 0.15, 0.75],
    "Doctor/Medical":      [0.05, 0.05, 0.90],
    "Pharmacy":            [0.05, 0.10, 0.85],
    "Business/Management": [0.15, 0.75, 0.10],
    "Arts/Humanities":     [0.85, 0.10, 0.05],
    "Science/Research":    [0.05, 0.05, 0.90],
    "Commerce/Finance":    [0.05, 0.85, 0.10],
    "Teaching/Education":  [0.40, 0.30, 0.30],
    "Law":                 [0.70, 0.20, 0.10],
    "Architecture":        [0.30, 0.10, 0.60],
    "Design/Creative":     [0.80, 0.10, 0.10],
    "Government Service":  [0.45, 0.30, 0.25],
}


class PredictionService:
    def __init__(self):
        self.scaler = StandardScaler()
        self.models = {}
        self.is_trained = False
        self.scaler_fitted = False

    # ─── Feature helpers ────────────────────────────────────────────────────

    def _get(self, marks: Dict, *names) -> float:
        for name in names:
            for k in [name, name.lower(),
                      name.lower().replace(" ", "_"),
                      name.lower().replace(" ", "_").replace("/", "_"),
                      name.lower().replace(" & ", "_and_")]:
                v = marks.get(k)
                if v is not None:
                    fv = float(v)
                    if fv > 0:
                        return fv
        return 0.0

    def _norm(self, marks: Dict, *names) -> float:
        return self._get(marks, *names) / 100.0

    def _prepare_features(self, academic_record: Dict) -> np.ndarray:
        raw10 = academic_record.get("tenth_marks", {}) or {}
        raw12 = academic_record.get("twelfth_marks", {}) or {}
        m10 = {k.lower().replace(" ", "_").replace("/", "_"): float(v) for k, v in raw10.items() if v}
        m12 = {k.lower().replace(" ", "_").replace("/", "_"): float(v) for k, v in raw12.items() if v}

        g10 = lambda *n: self._norm(m10, *n)
        g12 = lambda *n: self._norm(m12, *n)

        # 10th features
        eng10  = g10("english", "english_language")
        mat10  = g10("mathematics", "maths", "algebra", "geometry")
        sci10  = g10("science", "science_technology_i", "science_technology_ii")
        ss10   = g10("social_science", "history_political_science", "geography")
        lng10  = g10("hindi", "marathi", "kannada", "regional_language", "sanskrit")
        avg10  = sum(v for v in [eng10,mat10,sci10,ss10,lng10] if v>0) / max(sum(1 for v in [eng10,mat10,sci10,ss10,lng10] if v>0),1)

        # 12th features
        phy12  = g12("physics")
        chm12  = g12("chemistry")
        mat12  = g12("mathematics","maths","mathematics_statistics")
        bio12  = g12("biology","biotechnology")
        eng12  = g12("english")
        his12  = g12("history","history_political_science")
        geo12  = g12("geography")
        pol12  = g12("political_science","sociology","logic_philosophy")
        acc12  = g12("accountancy","bookkeeping_accountancy")
        bst12  = g12("business_studies","organisation_of_commerce","secretarial_practice")
        eco12  = g12("economics")
        cs12   = g12("computer_science","computer_applications","information_technology")
        avg12  = sum(v for v in [phy12,chm12,mat12,bio12,eng12,his12,geo12,pol12,acc12,bst12,eco12] if v>0) / \
                 max(sum(1 for v in [phy12,chm12,mat12,bio12,eng12,his12,geo12,pol12,acc12,bst12,eco12] if v>0),1)

        # Stream aggregates
        sci_agg  = sum(v for v in [phy12,chm12,mat12,bio12,sci10,mat10] if v>0) / max(sum(1 for v in [phy12,chm12,mat12,bio12,sci10,mat10] if v>0),1)
        com_agg  = sum(v for v in [acc12,bst12,eco12,mat12,mat10] if v>0) / max(sum(1 for v in [acc12,bst12,eco12,mat12,mat10] if v>0),1)
        art_agg  = sum(v for v in [his12,geo12,pol12,eng12,eng10,lng10] if v>0) / max(sum(1 for v in [his12,geo12,pol12,eng12,eng10,lng10] if v>0),1)

        has_deg = 1.0 if academic_record.get("current_degree") else 0.0
        cgpa    = min(float(academic_record.get("cgpa") or 0) / 10.0, 1.0)

        career   = (academic_record.get("career_preference") or "").strip()
        car_oh   = [1.0 if c == career else 0.0 for c in CAREER_LIST]

        stream   = (academic_record.get("stream12") or "").lower()
        str_oh   = [1.0 if "science" in stream else 0.0,
                    1.0 if "commerce" in stream else 0.0,
                    1.0 if ("art" in stream or "human" in stream) else 0.0]

        feats = [
            eng10, mat10, sci10, ss10, lng10, avg10,
            phy12, chm12, mat12, bio12, eng12, his12, geo12, pol12,
            acc12, bst12, eco12, cs12, avg12,
            sci_agg, com_agg, art_agg,
            has_deg, cgpa,
        ] + car_oh + str_oh

        return np.array(feats, dtype=np.float32).reshape(1, -1)

    # ─── Heuristic stream success ────────────────────────────────────────────

    def _calculate_stream_success(self, academic_record: Dict) -> Dict[str, float]:
        raw10 = academic_record.get("tenth_marks", {}) or {}
        raw12 = academic_record.get("twelfth_marks", {}) or {}
        m10 = {k.lower().replace(" ", "_").replace("/", "_"): float(v) for k, v in raw10.items() if v}
        m12 = {k.lower().replace(" ", "_").replace("/", "_"): float(v) for k, v in raw12.items() if v}

        g = lambda d, *keys: self._get(d, *keys)

        sci_marks = [g(m12,"physics"), g(m12,"chemistry"),
                     g(m12,"mathematics","maths","mathematics_statistics"),
                     g(m12,"biology","biotechnology"),
                     g(m10,"science","science_technology_i"), g(m10,"mathematics","maths","algebra")]
        com_marks = [g(m12,"accountancy","bookkeeping_accountancy"),
                     g(m12,"business_studies","organisation_of_commerce"),
                     g(m12,"economics"), g(m12,"mathematics","maths","mathematics_statistics"),
                     g(m10,"mathematics","maths","algebra")]
        art_marks = [g(m12,"history","history_political_science"), g(m12,"geography"),
                     g(m12,"political_science","sociology"), g(m12,"english"),
                     g(m10,"english","english_language"),
                     g(m10,"social_science","history_political_science")]

        def avg(lst):
            vals = [v for v in lst if v > 0]
            return sum(vals)/len(vals) if vals else 0.0

        sci = avg(sci_marks); com = avg(com_marks); art = avg(art_marks)

        stream = (academic_record.get("stream12") or "").lower()
        if "science" in stream:   sci = min(sci * 1.08, 100)
        elif "commerce" in stream: com = min(com * 1.08, 100)
        elif "art" in stream or "human" in stream: art = min(art * 1.08, 100)

        tot = sci + com + art
        if tot == 0:
            return {"arts": 33.3, "commerce": 33.3, "science": 33.4}
        return {"arts": round(art/tot*100,1), "commerce": round(com/tot*100,1), "science": round(sci/tot*100,1)}

    # ─── ANN Training ────────────────────────────────────────────────────────

    def _generate_sample(self, target_stream: str, n: int = 600) -> tuple:
        seed = {"science": 11, "commerce": 22, "arts": 33}.get(target_stream, 0)
        np.random.seed(seed)
        rows = []

        for _ in range(n):
            base = np.random.uniform(45, 96)
            ns = lambda s=9: float(np.random.normal(0, s))

            m10 = {k: float(np.clip(base + ns(), 20, 100))
                   for k in ["english","maths","science","social_science","hindi"]}

            if target_stream == "science":
                m12 = {k: float(np.clip(base + ns() + np.random.uniform(0,12), 20, 100))
                       for k in ["physics","chemistry","mathematics","biology","english"]}
                m12["computer_science"] = float(np.clip(base + ns(), 20, 100))
                stream12 = "Science"
            elif target_stream == "commerce":
                m12 = {k: float(np.clip(base + ns() + np.random.uniform(0,12), 20, 100))
                       for k in ["accountancy","business_studies","economics","english","mathematics"]}
                stream12 = "Commerce"
            else:
                m12 = {k: float(np.clip(base + ns() + np.random.uniform(0,12), 20, 100))
                       for k in ["history","geography","political_science","english"]}
                stream12 = "Arts/Humanities"

            weights = {"science":[0.1,0.1,0.8],"commerce":[0.1,0.8,0.1],"arts":[0.8,0.1,0.1]}[target_stream]
            # Pick from relevant subset only
            sub = {"science": CAREER_LIST[:4]+[CAREER_LIST[5]],
                   "commerce": [CAREER_LIST[3],CAREER_LIST[6],CAREER_LIST[7],CAREER_LIST[11]],
                   "arts": [CAREER_LIST[4],CAREER_LIST[7],CAREER_LIST[8],CAREER_LIST[10],CAREER_LIST[11]]}[target_stream]
            career = np.random.choice(sub)

            academic = {
                "tenth_marks": m10, "twelfth_marks": m12,
                "career_preference": career, "stream12": stream12,
                "current_degree": "" if np.random.random() < 0.5 else "Engineering",
                "cgpa": float(np.random.uniform(4.5, 9.8))
            }
            feat = self._prepare_features(academic).flatten()
            target = float(np.clip(base + float(np.random.normal(0,6)), 35, 97))
            rows.append(np.append(feat, target))

        arr = np.array(rows, dtype=np.float32)
        return arr[:, :-1], arr[:, -1]

    def _build_model(self, input_dim: int) -> tf.keras.Model:
        inp = tf.keras.Input(shape=(input_dim,))
        x = tf.keras.layers.Dense(128, activation="relu", kernel_regularizer=tf.keras.regularizers.l2(1e-4))(inp)
        x = tf.keras.layers.BatchNormalization()(x)
        x = tf.keras.layers.Dropout(0.3)(x)
        x = tf.keras.layers.Dense(64, activation="relu", kernel_regularizer=tf.keras.regularizers.l2(1e-4))(x)
        x = tf.keras.layers.BatchNormalization()(x)
        x = tf.keras.layers.Dropout(0.2)(x)
        x = tf.keras.layers.Dense(32, activation="relu")(x)
        x = tf.keras.layers.Dense(16, activation="relu")(x)
        out = tf.keras.layers.Dense(1, activation="sigmoid")(x)
        m = tf.keras.Model(inp, out)
        m.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3), loss="mse", metrics=["mae"])
        return m

    def _train(self):
        if self.is_trained:
            return
        input_dim = None
        for stream in ["science", "commerce", "arts"]:
            X, y = self._generate_sample(stream, n=700)
            if input_dim is None:
                input_dim = X.shape[1]
            X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.15, random_state=42)
            if not self.scaler_fitted:
                self.scaler.fit(X_tr)
                self.scaler_fitted = True
            Xts = self.scaler.transform(X_tr)
            Xvs = self.scaler.transform(X_te)
            model = self._build_model(input_dim)
            cb = [tf.keras.callbacks.EarlyStopping(monitor="val_loss", patience=10, restore_best_weights=True),
                  tf.keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=5)]
            model.fit(Xts, y_tr/100, epochs=100, batch_size=32,
                      validation_data=(Xvs, y_te/100), verbose=0, callbacks=cb)
            self.models[stream] = model
        self.is_trained = True

    # ─── Main API ────────────────────────────────────────────────────────────

    async def generate_prediction(self, academic_record: Dict, prediction_data: Dict) -> Dict[str, Any]:
        self._train()
        feats   = self._prepare_features(academic_record)
        feats_s = self.scaler.transform(feats)

        raw = {
            "science":  float(self.models["science"].predict(feats_s, verbose=0)[0][0] * 100),
            "commerce": float(self.models["commerce"].predict(feats_s, verbose=0)[0][0] * 100),
            "arts":     float(self.models["arts"].predict(feats_s, verbose=0)[0][0] * 100),
        }
        heuristic = self._calculate_stream_success(academic_record)
        blended   = {k: round(max(35, min(95, 0.62 * raw[k] + 0.38 * heuristic[k])), 1) for k in raw}

        career = (academic_record.get("career_preference") or "").strip()
        w = CAREER_STREAM_WEIGHTS.get(career, [0.33, 0.33, 0.34])
        chosen = round(max(40, min(95, w[0]*blended["arts"] + w[1]*blended["commerce"] + w[2]*blended["science"])), 1)

        # Simple strengths / weaknesses from marks
        m10 = {f"10th {k.replace('_',' ').title()}": float(v)
               for k, v in (academic_record.get("tenth_marks") or {}).items() if v}
        m12 = {f"12th {k.replace('_',' ').title()}": float(v)
               for k, v in (academic_record.get("twelfth_marks") or {}).items() if v}
        all_m = {**m10, **m12}
        sorted_m = sorted(all_m.items(), key=lambda x: x[1], reverse=True)
        strengths  = [f"Strong in {s} ({v:.0f}%)" for s, v in sorted_m[:3] if v >= 70]
        weaknesses = [f"Improve {s} ({v:.0f}%)" for s, v in reversed(sorted_m) if v < 65 and v > 0][:3]

        extra = {k: prediction_data.get(k) for k in ["personality","physical","behavioural","communication"] if prediction_data.get(k)}
        insights = await self._generate_ai_insights(academic_record, chosen, blended, extra)

        return {
            "chosen_field_success":  chosen,
            "current_degree_success": round(chosen * min(float(academic_record.get("cgpa") or 7)/10,1), 1) if academic_record.get("current_degree") else None,
            "arts_success":     blended["arts"],
            "commerce_success": blended["commerce"],
            "science_success":  blended["science"],
            "career_field":     career or "General",
            "strengths":        strengths or insights.get("strengths", []),
            "weaknesses":       weaknesses or insights.get("weaknesses", []),
            "recommendations":  insights.get("recommendations", []),
            "career_paths":     insights.get("career_paths", []),
            "next_steps":       insights.get("next_steps", []),
            "mentor_advice":    insights.get("mentor_advice", ""),
            "conclusion":       insights.get("conclusion", ""),
            "chart_data": {
                "labels": ["Arts","Commerce","Science"],
                "datasets": [{"data": [blended["arts"],blended["commerce"],blended["science"]],
                              "backgroundColor": ["rgba(124,58,237,.8)","rgba(217,119,6,.8)","rgba(52,81,178,.8)"],
                              "borderWidth": 2}]
            }
        }

    async def _generate_ai_insights(self, academic_record: Dict, chosen: float, streams: Dict, extra_tests: Dict = None) -> Dict:
        try:
            if not (settings.GEMINI_API_KEY or "").strip():
                raise RuntimeError("No key")
            model_name = (getattr(settings, "GEMINI_MODEL", "") or "gemini-1.5-flash").split(",")[0].strip()
            model = genai.GenerativeModel(model_name)

            career  = (academic_record.get("career_preference") or "Not specified").strip()
            m10_str = ", ".join(f"{k.replace('_',' ').title()}={v}%" for k,v in (academic_record.get("tenth_marks") or {}).items() if v)
            m12_str = ", ".join(f"{k.replace('_',' ').title()}={v}%" for k,v in (academic_record.get("twelfth_marks") or {}).items() if v)
            extra = ""
            if extra_tests:
                pers = (extra_tests.get("personality") or {})
                phys = (extra_tests.get("physical") or {})
                beh  = (extra_tests.get("behavioural") or {})
                comm = (extra_tests.get("communication") or {})
                if pers: extra += f"\nPersonality: {json.dumps(pers.get('scores',{}))}"
                if phys: extra += f"\nPhysical Health Score: {phys.get('health_score')}, BMI: {phys.get('bmi')}, Activity: {phys.get('activity_level')}"
                if beh:  extra += f"\nBehavioural: {json.dumps(beh.get('scores',{}))}"
                if comm: extra += f"\nCommunication: {json.dumps(comm.get('scores',{}))}"

            prompt = f"""You are an expert academic career counselor. Analyze this student and respond ONLY with valid JSON.

STUDENT:
- Preferred Career: {career}
- 12th Stream: {academic_record.get('stream12','N/A')}
- Current Degree: {academic_record.get('current_degree','None')}, CGPA: {academic_record.get('cgpa','N/A')}
- 10th Marks: {m10_str or 'N/A'}
- 12th Marks: {m12_str or 'N/A'}
{extra}

ANN SCORES: Chosen Field ({career}): {chosen}% | Arts: {streams['arts']}% | Commerce: {streams['commerce']}% | Science: {streams['science']}%

Return ONLY this JSON object (no markdown):
{{
  "strengths": ["specific strength 1 based on marks","specific strength 2","specific strength 3"],
  "weaknesses": ["specific weakness 1","specific weakness 2","specific weakness 3"],
  "recommendations": ["actionable rec 1","actionable rec 2","actionable rec 3","actionable rec 4"],
  "career_paths": ["specific degree/role 1","specific degree/role 2","specific degree/role 3","specific degree/role 4"],
  "next_steps": ["immediate action 1 for next 6 months","immediate action 2","immediate action 3"],
  "mentor_advice": "2-3 sentence personal advice to this student about {career} suitability based on their actual scores",
  "conclusion": "3-4 sentences: overall profile summary, {career} suitability, top alternative fields, and whether Masters vs internship vs direct work is recommended after graduation"
}}"""

            resp = await model.generate_content_async(prompt, generation_config={"temperature": 0.55, "max_output_tokens": 1600})
            text = resp.text.strip()
            start = text.find("{")
            end   = text.rfind("}") + 1
            return json.loads(text[start:end])

        except Exception as e:
            print(f"AI insights error: {e}")
            career = (academic_record.get("career_preference") or "your chosen field").strip()
            top    = max(streams, key=streams.get)
            return {
                "strengths": ["Consistent academic engagement", "Clear career direction", "Academic foundation present"],
                "weaknesses": ["Deepen subject expertise", "Develop practical skills", "Strengthen weak subjects"],
                "recommendations": [f"Research {career} entrance requirements", "Find a mentor in your target field", "Do a short internship or shadowing experience", "Build a portfolio relevant to your goals"],
                "career_paths": [career, f"{top.capitalize()} Honours degree", "Interdisciplinary program", "Professional certification course"],
                "next_steps": ["Shortlist target colleges and check cutoffs", "Prepare for relevant entrance exams", "Connect with current students in your preferred course"],
                "mentor_advice": f"Your ANN prediction score of {chosen:.0f}% for {career} is {'encouraging' if chosen>65 else 'a starting point — with focus, you can improve your alignment'}. Build on your {top} stream strengths.",
                "conclusion": f"Your strongest stream is {top.capitalize()} ({streams.get(top,0):.0f}%). {career} alignment is {chosen:.0f}%, which is {'good' if chosen>65 else 'moderate'}. Consider also exploring adjacent fields. After graduation, an internship is recommended before committing to a Masters programme."
            }