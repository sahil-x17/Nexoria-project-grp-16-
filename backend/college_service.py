"""
Nexoria College Recommender Service
- 50+ colleges including AISSSMS Pune group
- Shows recommendation basis (chosen field vs recommended field)
"""

from typing import Dict, List

COLLEGE_DB = [
  # ── Engineering ──────────────────────────────────────────────────────────────
  {"name":"IIT Bombay","location":"Mumbai, Maharashtra","type":"Government","ranking":1,"fees_lpa":2.5,"cutoff":"JEE Advanced Top 500","streams":["Science"],"careers":["Engineering","Science/Research","Design/Creative"],"exam":"JEE Advanced","website":"https://www.iitb.ac.in"},
  {"name":"IIT Delhi","location":"New Delhi","type":"Government","ranking":2,"fees_lpa":2.5,"cutoff":"JEE Advanced Top 500","streams":["Science"],"careers":["Engineering","Science/Research"],"exam":"JEE Advanced","website":"https://home.iitd.ac.in"},
  {"name":"IIT Madras","location":"Chennai, Tamil Nadu","type":"Government","ranking":3,"fees_lpa":2.5,"cutoff":"JEE Advanced Top 800","streams":["Science"],"careers":["Engineering","Science/Research"],"exam":"JEE Advanced","website":"https://www.iitm.ac.in"},
  {"name":"COEP Technological University Pune","location":"Pune, Maharashtra","type":"Government","ranking":10,"fees_lpa":1.2,"cutoff":"JEE Main 95+ percentile or MHT-CET 98+","streams":["Science"],"careers":["Engineering"],"exam":"JEE Main / MHT-CET","website":"https://www.coep.org.in"},
  {"name":"NIT Trichy","location":"Tiruchirappalli, Tamil Nadu","type":"Government","ranking":8,"fees_lpa":1.5,"cutoff":"JEE Main 95-99 percentile","streams":["Science"],"careers":["Engineering"],"exam":"JEE Main","website":"https://www.nitt.edu"},
  {"name":"BITS Pilani","location":"Pilani, Rajasthan","type":"Private","ranking":6,"fees_lpa":5.5,"cutoff":"BITSAT 320+","streams":["Science"],"careers":["Engineering","Science/Research"],"exam":"BITSAT","website":"https://www.bits-pilani.ac.in"},
  {"name":"VIT Vellore","location":"Vellore, Tamil Nadu","type":"Private","ranking":15,"fees_lpa":3.2,"cutoff":"VITEEE 90+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"VITEEE","website":"https://vit.ac.in"},
  {"name":"SRM Institute of Science and Technology","location":"Chennai, Tamil Nadu","type":"Private","ranking":18,"fees_lpa":3.0,"cutoff":"SRMJEEE 75+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"SRMJEEE","website":"https://www.srmist.edu.in"},
  # ── AISSSMS Group — Pune ─────────────────────────────────────────────────────
  {"name":"AISSSMS College of Engineering (AISSMS COE)","location":"Pune, Maharashtra","type":"Private","ranking":42,"fees_lpa":1.4,"cutoff":"MHT-CET 70+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://aissmscoe.com","group":"AISSMS Pune"},
  {"name":"AISSMS Institute of Information Technology (IOIT)","location":"Pune, Maharashtra","type":"Private","ranking":45,"fees_lpa":1.2,"cutoff":"MHT-CET 65+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://aissmsiiit.org","group":"AISSMS Pune"},
  {"name":"AISSMS College of Pharmacy","location":"Pune, Maharashtra","type":"Private","ranking":30,"fees_lpa":0.9,"cutoff":"NEET 50+ or MHT-CET PCB 60+","streams":["Science"],"careers":["Pharmacy"],"exam":"NEET / MHT-CET","website":"https://aissmscp.edu.in","group":"AISSMS Pune"},
  {"name":"AISSMS Institute of Management (IMCOST)","location":"Pune, Maharashtra","type":"Private","ranking":55,"fees_lpa":1.1,"cutoff":"MAH-CET MBA 60+ percentile","streams":["Commerce","Science"],"careers":["Business/Management"],"exam":"MAH-CET MBA / CMAT","website":"https://imcost.edu.in","group":"AISSMS Pune"},
  {"name":"AISSMS Polytechnic","location":"Pune, Maharashtra","type":"Private","ranking":50,"fees_lpa":0.5,"cutoff":"Maharashtra Diploma CET 50+","streams":["Science"],"careers":["Engineering"],"exam":"Maharashtra Diploma CET","website":"https://aissmspolytechnic.com","group":"AISSMS Pune"},
  {"name":"AISSMS College of Hotel Management","location":"Pune, Maharashtra","type":"Private","ranking":35,"fees_lpa":1.0,"cutoff":"Class 12 50%+ any stream","streams":["Arts/Humanities","Commerce","Science"],"careers":["Other"],"exam":"Direct / MHMCT CET","website":"https://aissmshotelmgmt.edu.in","group":"AISSMS Pune"},
  # ── More Pune Colleges ────────────────────────────────────────────────────────
  {"name":"Symbiosis Institute of Technology (SIT Pune)","location":"Pune, Maharashtra","type":"Private","ranking":32,"fees_lpa":2.8,"cutoff":"JEE Main 80+ or MHT-CET 85+","streams":["Science"],"careers":["Engineering"],"exam":"JEE Main / MHT-CET","website":"https://www.sitpune.edu.in"},
  {"name":"MIT College of Engineering Pune (MITCOE)","location":"Pune, Maharashtra","type":"Private","ranking":35,"fees_lpa":1.6,"cutoff":"MHT-CET 80+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://www.mitcoe.edu.in"},
  {"name":"Pune Institute of Computer Technology (PICT)","location":"Pune, Maharashtra","type":"Private","ranking":33,"fees_lpa":1.5,"cutoff":"MHT-CET 90+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://www.pict.edu"},
  {"name":"Vishwakarma Institute of Technology (VIT Pune)","location":"Pune, Maharashtra","type":"Private","ranking":36,"fees_lpa":1.5,"cutoff":"MHT-CET 80+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://www.vit.edu"},
  {"name":"Dr. D. Y. Patil Institute of Technology Pimpri","location":"Pimpri, Pune, Maharashtra","type":"Private","ranking":40,"fees_lpa":1.3,"cutoff":"MHT-CET 70+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://dypiemr.ac.in"},
  {"name":"Sinhgad College of Engineering Pune","location":"Pune, Maharashtra","type":"Private","ranking":44,"fees_lpa":1.1,"cutoff":"MHT-CET 65+ percentile","streams":["Science"],"careers":["Engineering"],"exam":"MHT-CET","website":"https://engg.sinhgad.edu"},
  # ── Medical ───────────────────────────────────────────────────────────────────
  {"name":"AIIMS New Delhi","location":"New Delhi","type":"Government","ranking":1,"fees_lpa":0.1,"cutoff":"NEET 99.9 percentile","streams":["Science"],"careers":["Doctor/Medical","Pharmacy"],"exam":"NEET-UG","website":"https://www.aiims.edu"},
  {"name":"AIIMS Pune","location":"Pune, Maharashtra","type":"Government","ranking":5,"fees_lpa":0.1,"cutoff":"NEET 99+ percentile","streams":["Science"],"careers":["Doctor/Medical"],"exam":"NEET-UG","website":"https://aiimspune.edu.in"},
  {"name":"Grant Medical College Mumbai","location":"Mumbai, Maharashtra","type":"Government","ranking":12,"fees_lpa":0.08,"cutoff":"NEET 95+ percentile","streams":["Science"],"careers":["Doctor/Medical"],"exam":"NEET-UG","website":"https://grantmedicalcollege.com"},
  {"name":"Kasturba Medical College Manipal","location":"Manipal, Karnataka","type":"Private","ranking":8,"fees_lpa":15.0,"cutoff":"NEET 85+ percentile","streams":["Science"],"careers":["Doctor/Medical"],"exam":"NEET-UG","website":"https://manipal.edu/kmc-manipal.html"},
  {"name":"B.J. Medical College Pune","location":"Pune, Maharashtra","type":"Government","ranking":14,"fees_lpa":0.09,"cutoff":"NEET 92+ percentile","streams":["Science"],"careers":["Doctor/Medical"],"exam":"NEET-UG","website":"https://bjmcpune.edu.in"},
  # ── Pharmacy ──────────────────────────────────────────────────────────────────
  {"name":"Bombay College of Pharmacy","location":"Mumbai, Maharashtra","type":"Government","ranking":3,"fees_lpa":0.5,"cutoff":"MHT-CET Pharmacy 85+","streams":["Science"],"careers":["Pharmacy"],"exam":"MHT-CET (PCB)","website":"https://bcp.edu.in"},
  {"name":"JSS College of Pharmacy","location":"Ooty / Mysuru","type":"Private","ranking":2,"fees_lpa":2.5,"cutoff":"NEET 70+ percentile","streams":["Science"],"careers":["Pharmacy"],"exam":"NEET / KCET","website":"https://jssonline.org"},
  {"name":"Poona College of Pharmacy","location":"Pune, Maharashtra","type":"Private","ranking":22,"fees_lpa":0.8,"cutoff":"MHT-CET PCB 65+","streams":["Science"],"careers":["Pharmacy"],"exam":"MHT-CET","website":"https://pcp.edu.in"},
  # ── Law ───────────────────────────────────────────────────────────────────────
  {"name":"NLSIU Bangalore","location":"Bengaluru, Karnataka","type":"Government","ranking":1,"fees_lpa":2.0,"cutoff":"CLAT Top 200","streams":["Arts/Humanities","Commerce"],"careers":["Law"],"exam":"CLAT","website":"https://www.nls.ac.in"},
  {"name":"NALSAR Hyderabad","location":"Hyderabad, Telangana","type":"Government","ranking":2,"fees_lpa":2.2,"cutoff":"CLAT Top 500","streams":["Arts/Humanities","Commerce"],"careers":["Law"],"exam":"CLAT","website":"https://nalsar.ac.in"},
  {"name":"Symbiosis Law School Pune","location":"Pune, Maharashtra","type":"Private","ranking":5,"fees_lpa":4.0,"cutoff":"SLAT 70+ percentile","streams":["Arts/Humanities","Commerce"],"careers":["Law"],"exam":"SLAT","website":"https://symlaw.ac.in"},
  {"name":"ILS Law College Pune","location":"Pune, Maharashtra","type":"Government","ranking":7,"fees_lpa":0.3,"cutoff":"MH-CET Law 80+","streams":["Arts/Humanities","Commerce"],"careers":["Law"],"exam":"MH-CET Law","website":"https://www.ilspune.edu.in"},
  # ── Business / MBA ────────────────────────────────────────────────────────────
  {"name":"IIM Ahmedabad","location":"Ahmedabad, Gujarat","type":"Government","ranking":1,"fees_lpa":13.0,"cutoff":"CAT 99.5 percentile","streams":["Commerce","Science","Arts/Humanities"],"careers":["Business/Management","Commerce/Finance"],"exam":"CAT","website":"https://www.iima.ac.in"},
  {"name":"IIM Bangalore","location":"Bengaluru, Karnataka","type":"Government","ranking":2,"fees_lpa":13.0,"cutoff":"CAT 99 percentile","streams":["Commerce","Science","Arts/Humanities"],"careers":["Business/Management","Commerce/Finance"],"exam":"CAT","website":"https://www.iimb.ac.in"},
  {"name":"SIBM Pune","location":"Pune, Maharashtra","type":"Private","ranking":12,"fees_lpa":8.5,"cutoff":"SNAP 97+ percentile","streams":["Commerce","Science"],"careers":["Business/Management"],"exam":"SNAP","website":"https://www.sibmpune.edu.in"},
  {"name":"SP Jain Institute of Management Mumbai","location":"Mumbai, Maharashtra","type":"Private","ranking":8,"fees_lpa":9.0,"cutoff":"CAT/XAT 95+ percentile","streams":["Commerce","Science"],"careers":["Business/Management","Commerce/Finance"],"exam":"CAT / XAT","website":"https://www.spjain.org"},
  {"name":"NMIMS Mumbai","location":"Mumbai, Maharashtra","type":"Private","ranking":10,"fees_lpa":8.0,"cutoff":"NMAT 215+","streams":["Commerce","Science"],"careers":["Business/Management","Commerce/Finance","Pharmacy"],"exam":"NMAT","website":"https://www.nmims.edu"},
  # ── Commerce ──────────────────────────────────────────────────────────────────
  {"name":"Shri Ram College of Commerce (SRCC)","location":"New Delhi","type":"Government","ranking":1,"fees_lpa":0.3,"cutoff":"CUET 95+ percentile","streams":["Commerce"],"careers":["Commerce/Finance","Business/Management"],"exam":"CUET","website":"https://www.srcc.edu"},
  {"name":"Sydenham College of Commerce Mumbai","location":"Mumbai, Maharashtra","type":"Government","ranking":4,"fees_lpa":0.15,"cutoff":"Class 12 Commerce 85%+","streams":["Commerce"],"careers":["Commerce/Finance","Business/Management"],"exam":"Direct Merit","website":"https://www.sydenham.ac.in"},
  {"name":"Fergusson College Pune","location":"Pune, Maharashtra","type":"Government","ranking":3,"fees_lpa":0.2,"cutoff":"Class 12 60%+","streams":["Arts/Humanities","Commerce","Science"],"careers":["Arts/Humanities","Teaching/Education","Government Service","Commerce/Finance"],"exam":"Direct Merit / CUET","website":"https://fergusson.edu"},
  {"name":"Symbiosis College of Arts and Commerce Pune","location":"Pune, Maharashtra","type":"Private","ranking":15,"fees_lpa":0.8,"cutoff":"Class 12 65%+","streams":["Arts/Humanities","Commerce"],"careers":["Arts/Humanities","Commerce/Finance","Business/Management"],"exam":"Direct Merit","website":"https://www.symbiosiscollege.edu.in"},
  # ── Architecture / Design ─────────────────────────────────────────────────────
  {"name":"Sir JJ College of Architecture Mumbai","location":"Mumbai, Maharashtra","type":"Government","ranking":2,"fees_lpa":0.4,"cutoff":"NATA 120+","streams":["Science","Arts/Humanities"],"careers":["Architecture","Design/Creative"],"exam":"NATA","website":"https://sjjca.edu.in"},
  {"name":"School of Planning and Architecture Delhi","location":"New Delhi","type":"Government","ranking":1,"fees_lpa":0.8,"cutoff":"JEE Paper 2 + NATA","streams":["Science","Arts/Humanities"],"careers":["Architecture"],"exam":"NATA / JEE Paper 2","website":"https://spa.ac.in"},
  {"name":"National Institute of Design Ahmedabad","location":"Ahmedabad, Gujarat","type":"Government","ranking":1,"fees_lpa":2.0,"cutoff":"NID DAT 70+","streams":["Arts/Humanities","Science"],"careers":["Design/Creative","Architecture"],"exam":"NID DAT","website":"https://www.nid.edu"},
  {"name":"Symbiosis Institute of Design Pune","location":"Pune, Maharashtra","type":"Private","ranking":5,"fees_lpa":4.5,"cutoff":"SEED 65+","streams":["Arts/Humanities"],"careers":["Design/Creative"],"exam":"SEED","website":"https://sid.edu.in"},
  # ── Science / Research ────────────────────────────────────────────────────────
  {"name":"IISc Bangalore","location":"Bengaluru, Karnataka","type":"Government","ranking":1,"fees_lpa":0.5,"cutoff":"KVPY / JEE Advanced Top 100","streams":["Science"],"careers":["Science/Research","Engineering"],"exam":"KVPY / JEE Advanced","website":"https://www.iisc.ac.in"},
  {"name":"IISER Pune","location":"Pune, Maharashtra","type":"Government","ranking":3,"fees_lpa":0.8,"cutoff":"KVPY / JEE Advanced 1000","streams":["Science"],"careers":["Science/Research"],"exam":"IISER Aptitude Test / KVPY","website":"https://www.iiserpune.ac.in"},
  # ── Government / Teaching ─────────────────────────────────────────────────────
  {"name":"LBSNAA Mussoorie","location":"Mussoorie, Uttarakhand","type":"Government","ranking":1,"fees_lpa":0.0,"cutoff":"UPSC CSE Top 500","streams":["Arts/Humanities","Commerce","Science"],"careers":["Government Service"],"exam":"UPSC CSE","website":"https://www.lbsnaa.gov.in"},
  {"name":"TISS Mumbai","location":"Mumbai, Maharashtra","type":"Government","ranking":1,"fees_lpa":0.5,"cutoff":"TISSNET 70+ percentile","streams":["Arts/Humanities","Commerce"],"careers":["Teaching/Education","Government Service"],"exam":"TISSNET","website":"https://www.tiss.edu"},
]

ENTRANCE_EXAMS = [
  {"name":"JEE Main","full_name":"Joint Entrance Examination (Main)","conducting_body":"NTA","frequency":"Twice a year (Jan & Apr)","mode":"Online CBT","for":"B.E/B.Tech at NITs, IIITs, GFTIs","website":"https://jeemain.nta.nic.in"},
  {"name":"JEE Advanced","full_name":"Joint Entrance Examination (Advanced)","conducting_body":"IITs","frequency":"Once a year (May)","mode":"Online CBT","for":"B.Tech/B.Sc at all 23 IITs","website":"https://jeeadv.ac.in"},
  {"name":"NEET-UG","full_name":"National Eligibility cum Entrance Test (UG)","conducting_body":"NTA","frequency":"Once a year (May)","mode":"Offline OMR","for":"MBBS, BDS, BAMS, BHMS across India","website":"https://neet.nta.nic.in"},
  {"name":"CLAT","full_name":"Common Law Admission Test","conducting_body":"Consortium of NLUs","frequency":"Once a year (Dec)","mode":"Online CBT","for":"5-year BA LLB at all 24 National Law Universities","website":"https://consortiumofnlus.ac.in"},
  {"name":"CAT","full_name":"Common Admission Test","conducting_body":"IIMs","frequency":"Once a year (Nov/Dec)","mode":"Online CBT","for":"MBA/PGDM at IIMs and 1000+ B-schools","website":"https://iimcat.ac.in"},
  {"name":"MHT-CET","full_name":"Maharashtra Common Entrance Test","conducting_body":"MHT-CET Cell Maharashtra","frequency":"Once a year (Apr/May)","mode":"Online CBT","for":"B.E/B.Tech, B.Pharm in Maharashtra","website":"https://mhtcet2024.mahacet.org"},
  {"name":"BITSAT","full_name":"BITS Admission Test","conducting_body":"BITS Pilani","frequency":"Once a year (May/Jun)","mode":"Online CBT","for":"B.E/B.Pharm at BITS Pilani, Goa, Hyderabad","website":"https://www.bitsadmission.com"},
  {"name":"CUET","full_name":"Common University Entrance Test","conducting_body":"NTA","frequency":"Once a year (May)","mode":"Online CBT","for":"UG admissions to all Central Universities (DU, BHU, JNU)","website":"https://cuet.samarth.ac.in"},
  {"name":"NATA","full_name":"National Aptitude Test in Architecture","conducting_body":"Council of Architecture","frequency":"3 times a year","mode":"Online","for":"B.Arch admissions across India","website":"https://www.nata.in"},
  {"name":"NID DAT","full_name":"NID Design Aptitude Test","conducting_body":"NID Ahmedabad","frequency":"Once a year (Jan)","mode":"Offline","for":"B.Des, M.Des at NIDs across India","website":"https://admissions.nid.edu"},
  {"name":"UPSC CSE","full_name":"Civil Services Examination","conducting_body":"UPSC","frequency":"Once a year","mode":"Offline","for":"IAS, IPS, IFS and other Central Services","website":"https://upsc.gov.in"},
  {"name":"SNAP","full_name":"Symbiosis National Aptitude Test","conducting_body":"Symbiosis International University","frequency":"Once a year (Dec)","mode":"Online CBT","for":"MBA at Symbiosis institutes (SIBM, SCMHRD, SIIB)","website":"https://www.snaptest.org"},
  {"name":"SLAT","full_name":"Symbiosis Law Admission Test","conducting_body":"Symbiosis International University","frequency":"Once a year (May)","mode":"Online CBT","for":"BA LLB, BBA LLB at Symbiosis Law Schools","website":"https://symlaw.ac.in"},
  {"name":"MH-CET Law","full_name":"Maharashtra Law Common Entrance Test","conducting_body":"CET Cell Maharashtra","frequency":"Once a year","mode":"Online CBT","for":"3-year and 5-year LLB in Maharashtra","website":"https://cetcell.mahacet.org"},
  {"name":"KVPY","full_name":"Kishore Vaigyanik Protsahan Yojana","conducting_body":"IISc Bangalore","frequency":"Once a year (Nov)","mode":"Offline + Interview","for":"Scholarship + admission to IISc, IISERs","website":"https://www.kvpy.iisc.ernet.in"},
  {"name":"VITEEE","full_name":"VIT Engineering Entrance Examination","conducting_body":"VIT University","frequency":"Once a year (Apr)","mode":"Online CBT","for":"B.Tech at VIT campuses","website":"https://viteee.vit.ac.in"},
]


class CollegeRecommender:
    def __init__(self):
        self.db = COLLEGE_DB
        self.exams = ENTRANCE_EXAMS

    def _score_college(self, college: Dict, profile: Dict) -> Dict:
        score = 0.0
        basis_reasons = []
        career_chosen = (profile.get("career_preference") or "").strip()
        stream = (profile.get("stream12") or "").strip()
        arts_s = float(profile.get("arts_success") or 0)
        com_s  = float(profile.get("commerce_success") or 0)
        sci_s  = float(profile.get("science_success") or 0)
        chosen_success = float(profile.get("chosen_field_success") or 0)
        col_streams = college.get("streams", [])
        col_careers = college.get("careers", [])

        chosen_match = False
        if career_chosen and any(career_chosen.lower() in c.lower() or c.lower() in career_chosen.lower() for c in col_careers):
            score += 38
            chosen_match = True
            basis_reasons.append("chosen_field")

        rec_match = False
        top_stream = "Science" if sci_s >= com_s and sci_s >= arts_s else ("Commerce" if com_s >= arts_s else "Arts")
        if not chosen_match:
            stream_career_map = {
                "Science": ["Engineering","Doctor/Medical","Pharmacy","Science/Research","Architecture"],
                "Commerce": ["Business/Management","Commerce/Finance","Law"],
                "Arts": ["Law","Arts/Humanities","Teaching/Education","Design/Creative","Government Service"],
            }
            recommended = stream_career_map.get(top_stream, [])
            if any(any(r.lower() in c.lower() for r in recommended) for c in col_careers):
                score += 22
                rec_match = True
                basis_reasons.append("recommended_field")

        if stream and any(stream.lower() in s.lower() for s in col_streams):
            score += 22
            basis_reasons.append("stream_match")
        elif col_streams:
            top_val = max(sci_s, com_s, arts_s)
            if "Science" in col_streams and sci_s == top_val and sci_s > 40:
                score += 14; basis_reasons.append("science_strength")
            elif "Commerce" in col_streams and com_s == top_val and com_s > 40:
                score += 14; basis_reasons.append("commerce_strength")
            elif "Arts/Humanities" in col_streams and arts_s == top_val and arts_s > 40:
                score += 12; basis_reasons.append("arts_strength")

        max_s = max(sci_s, com_s, arts_s)
        if max_s >= 80:   score += 12; basis_reasons.append("strong_academics")
        elif max_s >= 65: score += 8
        elif max_s >= 50: score += 4

        if chosen_success >= 70: score += 8
        elif chosen_success >= 50: score += 4

        return {
            "match_score": round(min(score, 100)),
            "basis": list(set(basis_reasons)),
            "chosen_match": chosen_match,
            "rec_match": rec_match,
        }

    def _basis_label(self, basis: List[str], chosen: str, top_stream: str) -> str:
        reasons = []
        if "chosen_field"     in basis: reasons.append("Your chosen career: " + chosen)
        if "recommended_field" in basis: reasons.append("Recommended for your " + top_stream + " stream")
        if "stream_match"     in basis: reasons.append("Matches your 12th stream")
        if "science_strength"  in basis: reasons.append("Science stream strength")
        if "commerce_strength" in basis: reasons.append("Commerce stream strength")
        if "arts_strength"     in basis: reasons.append("Arts stream strength")
        if "strong_academics"  in basis: reasons.append("Competitive academic scores")
        return " · ".join(reasons) if reasons else "Stream compatibility"

    def get_recommendations(self, profile: Dict, top_n: int = 12) -> Dict:
        career = (profile.get("career_preference") or "").strip()
        arts_s = float(profile.get("arts_success") or 33)
        com_s  = float(profile.get("commerce_success") or 33)
        sci_s  = float(profile.get("science_success") or 34)

        if sci_s >= com_s and sci_s >= arts_s:
            top_stream, top_pct = "Science", sci_s
        elif com_s >= arts_s:
            top_stream, top_pct = "Commerce", com_s
        else:
            top_stream, top_pct = "Arts", arts_s

        scored = []
        for col in self.db:
            result = self._score_college(col, profile)
            if result["match_score"] > 0:
                scored.append({
                    **col,
                    "match_score": result["match_score"],
                    "basis": result["basis"],
                    "basis_label": self._basis_label(result["basis"], career, top_stream),
                    "recommended_for": "chosen_field" if result["chosen_match"] else ("recommended_field" if result["rec_match"] else "stream_match"),
                })

        scored.sort(key=lambda x: x["match_score"], reverse=True)
        top_colleges = scored[:top_n]

        reach  = [c for c in top_colleges if c["match_score"] >= 75][:3]
        target = [c for c in top_colleges if 52 <= c["match_score"] < 75][:4]
        safety = [c for c in top_colleges if c["match_score"] < 52][:3]

        chosen_field_colleges = [c for c in top_colleges if c.get("recommended_for") == "chosen_field"]
        rec_field_colleges    = [c for c in top_colleges if c.get("recommended_for") != "chosen_field"]
        aissms_colleges       = [c for c in scored if c.get("group") == "AISSMS Pune"]

        seen_exams, relevant_exams = set(), []
        for col in top_colleges:
            exam_name = col.get("exam", "")
            if exam_name and exam_name not in seen_exams:
                seen_exams.add(exam_name)
                for ex in self.exams:
                    if ex["name"].lower() in exam_name.lower() or exam_name.lower() in ex["name"].lower():
                        relevant_exams.append(ex)
                        break

        return {
            "career": career,
            "stream": profile.get("stream12", ""),
            "top_stream": top_stream,
            "top_stream_pct": round(top_pct),
            "stream_scores": {"arts": arts_s, "commerce": com_s, "science": sci_s},
            "reach_colleges": reach,
            "target_colleges": target,
            "safety_colleges": safety,
            "all_colleges": top_colleges,
            "chosen_field_colleges": chosen_field_colleges,
            "recommended_field_colleges": rec_field_colleges,
            "aissms_colleges": aissms_colleges,
            "relevant_exams": relevant_exams[:6],
            "total_matched": len(scored),
        }


college_recommender = CollegeRecommender()