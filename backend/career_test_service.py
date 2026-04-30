"""
Career compatibility test: generate questions via Gemini (primary) or
career-specific offline question banks (fallback).

Correct answers are stored server-side only; frontend never receives them.
"""
import json
import random
import re
import sys
import os
import time
from typing import Dict, List, Optional, Tuple

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import google.generativeai as genai
from config import settings


def _configure_gemini():
    genai.configure(api_key=(settings.GEMINI_API_KEY or "").strip())


CAREER_FIELD_LABELS = {
    "engineering":  "Engineering",
    "pharmacy":     "Pharmacy",
    "commerce":     "Commerce and Finance",
    "science":      "Science and Research",
    "arts":         "Arts and Humanities",
    "business":     "Business and Management",
    "teaching":     "Teaching and Education",
    "medical":      "Medicine and Healthcare",
    "technology":   "Information Technology",
    "law":          "Law",
    "design":       "Design and Creative Arts",
    "government":   "Government and Civil Services",
    "architecture": "Architecture",
}

NUM_QUESTIONS = 15


# ── Career-Specific Offline Question Banks ────────────────────────────────────
# Each bank has 20+ questions; 15 are randomly selected per session.

QUESTION_BANKS: Dict[str, List[Dict]] = {

    "engineering": [
        {"q": "What does Ohm's Law state?", "opts": ["V = IR", "V = I/R", "V = I + R", "V = I² R"], "c": 0},
        {"q": "Which material is the best conductor of electricity?", "opts": ["Iron", "Copper", "Silver", "Aluminium"], "c": 2},
        {"q": "Newton's Second Law of Motion states that Force equals:", "opts": ["mass × velocity", "mass × acceleration", "mass / acceleration", "mass + acceleration"], "c": 1},
        {"q": "What is the SI unit of electric current?", "opts": ["Volt", "Watt", "Ampere", "Ohm"], "c": 2},
        {"q": "In a series circuit, resistors are connected:", "opts": ["in parallel", "end-to-end in a single path", "with separate branches", "through a capacitor"], "c": 1},
        {"q": "The process of converting an analogue signal to digital is called:", "opts": ["Modulation", "Amplification", "Digitisation", "Rectification"], "c": 2},
        {"q": "Which engineering branch deals with roads, bridges, and dams?", "opts": ["Mechanical", "Electrical", "Civil", "Chemical"], "c": 2},
        {"q": "What does CPU stand for in computing?", "opts": ["Central Process Unit", "Central Processing Unit", "Control Processing Unit", "Core Processing Unit"], "c": 1},
        {"q": "Pascal (Pa) is the unit of:", "opts": ["Force", "Pressure", "Energy", "Power"], "c": 1},
        {"q": "Which gate outputs 1 only when all inputs are 1?", "opts": ["OR gate", "NOT gate", "AND gate", "XOR gate"], "c": 2},
        {"q": "The density of water at 4°C is approximately:", "opts": ["0.5 g/cm³", "1 g/cm³", "2 g/cm³", "10 g/cm³"], "c": 1},
        {"q": "Which law states that the volume of a gas is inversely proportional to its pressure (at constant temperature)?", "opts": ["Charles's Law", "Boyle's Law", "Avogadro's Law", "Gay-Lussac's Law"], "c": 1},
        {"q": "In engineering, CAD stands for:", "opts": ["Computer Aided Design", "Computer Aided Drafting", "Computer Aided Development", "Both A and B"], "c": 3},
        {"q": "What is the function of a transistor?", "opts": ["Store charge", "Amplify or switch electronic signals", "Convert AC to DC", "Measure current"], "c": 1},
        {"q": "Which type of bridge uses cables to support its deck?", "opts": ["Arch bridge", "Beam bridge", "Cable-stayed bridge", "Truss bridge"], "c": 2},
        {"q": "The efficiency of a machine is always:", "opts": ["Greater than 100%", "Equal to 100%", "Less than 100%", "Unpredictable"], "c": 2},
        {"q": "Thermodynamics First Law states that energy can be:", "opts": ["Created but not destroyed", "Destroyed but not created", "Neither created nor destroyed", "Created and destroyed"], "c": 2},
        {"q": "Which programming language is most commonly used in embedded systems?", "opts": ["Python", "Java", "C", "HTML"], "c": 2},
        {"q": "What does API stand for?", "opts": ["Application Programming Interface", "Application Protocol Interface", "Automated Programming Interface", "Application Process Integration"], "c": 0},
        {"q": "Stress in a material is defined as:", "opts": ["Force × Area", "Force / Area", "Area / Force", "Force + Area"], "c": 1},
        {"q": "Which software development model follows a linear sequential approach?", "opts": ["Agile", "Scrum", "Waterfall", "Kanban"], "c": 2},
        {"q": "An algorithm is best described as:", "opts": ["A programming language", "A set of step-by-step instructions to solve a problem", "A type of computer hardware", "A database query"], "c": 1},
    ],

    "medical": [
        {"q": "Which organ produces insulin?", "opts": ["Liver", "Kidney", "Pancreas", "Stomach"], "c": 2},
        {"q": "The normal resting heart rate for adults is:", "opts": ["40–50 bpm", "60–100 bpm", "110–130 bpm", "150–180 bpm"], "c": 1},
        {"q": "DNA stands for:", "opts": ["Deoxyribonucleic Acid", "Diribonucleic Acid", "Deoxyribose Nucleic Acid", "Dinucleic Acid"], "c": 0},
        {"q": "Which blood group is known as the universal donor?", "opts": ["A+", "B+", "O−", "AB+"], "c": 2},
        {"q": "The largest organ of the human body is:", "opts": ["Liver", "Lungs", "Skin", "Brain"], "c": 2},
        {"q": "Which vitamin is produced when skin is exposed to sunlight?", "opts": ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"], "c": 3},
        {"q": "Haemoglobin carries which gas in the bloodstream?", "opts": ["Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen"], "c": 2},
        {"q": "The human body has how many bones in adulthood?", "opts": ["206", "256", "186", "196"], "c": 0},
        {"q": "Which part of the brain controls balance and coordination?", "opts": ["Cerebrum", "Cerebellum", "Medulla oblongata", "Hypothalamus"], "c": 1},
        {"q": "Antibiotics are effective against:", "opts": ["Viral infections", "Bacterial infections", "Fungal infections", "Parasitic infections"], "c": 1},
        {"q": "The process by which the body maintains a stable internal temperature is called:", "opts": ["Homeostasis", "Osmosis", "Diffusion", "Metabolism"], "c": 0},
        {"q": "NEET is required for admission to:", "opts": ["Engineering colleges", "Medical colleges (MBBS/BDS)", "Law colleges", "Management colleges"], "c": 1},
        {"q": "Which chamber of the heart pumps blood to the lungs?", "opts": ["Left atrium", "Left ventricle", "Right atrium", "Right ventricle"], "c": 3},
        {"q": "The scientific study of drugs and their effects is called:", "opts": ["Pathology", "Pharmacology", "Epidemiology", "Histology"], "c": 1},
        {"q": "Which part of the nephron is responsible for filtration?", "opts": ["Loop of Henle", "Glomerulus", "Collecting duct", "Distal tubule"], "c": 1},
        {"q": "Diabetes mellitus is primarily caused by a deficiency of:", "opts": ["Glucagon", "Thyroxine", "Insulin", "Cortisol"], "c": 2},
        {"q": "The Hippocratic Oath is taken by:", "opts": ["Lawyers", "Doctors", "Engineers", "Pharmacists"], "c": 1},
        {"q": "Which imaging technique uses magnetic fields and radio waves?", "opts": ["X-ray", "CT scan", "MRI", "Ultrasound"], "c": 2},
        {"q": "Penicillin was discovered by:", "opts": ["Louis Pasteur", "Alexander Fleming", "Robert Koch", "Joseph Lister"], "c": 1},
        {"q": "Red blood cells are produced in the:", "opts": ["Liver", "Spleen", "Bone marrow", "Kidney"], "c": 2},
    ],

    "pharmacy": [
        {"q": "Pharmacokinetics studies:", "opts": ["How drugs are discovered", "How the body processes drugs (absorption, distribution, metabolism, excretion)", "The chemical structure of drugs", "Drug pricing"], "c": 1},
        {"q": "What does 'bioavailability' of a drug mean?", "opts": ["How expensive it is", "The fraction of the dose that reaches systemic circulation unchanged", "Its shelf life", "Its solubility in water"], "c": 1},
        {"q": "The pH of a neutral solution at 25°C is:", "opts": ["0", "7", "14", "10"], "c": 1},
        {"q": "Which route of administration provides the fastest drug effect?", "opts": ["Oral", "Topical", "Intravenous", "Sublingual"], "c": 2},
        {"q": "Analgesics are drugs that:", "opts": ["Lower blood pressure", "Relieve pain", "Treat infections", "Reduce inflammation only"], "c": 1},
        {"q": "WHO stands for:", "opts": ["World Health Organisation", "World Hospital Organisation", "World Hygiene Office", "World Health Office"], "c": 0},
        {"q": "Which organ is primarily responsible for drug metabolism?", "opts": ["Kidney", "Heart", "Liver", "Lungs"], "c": 2},
        {"q": "Aspirin belongs to which class of drugs?", "opts": ["Antibiotic", "Antifungal", "NSAID (Non-Steroidal Anti-Inflammatory Drug)", "Antiviral"], "c": 2},
        {"q": "Drug excretion primarily occurs through:", "opts": ["Skin", "Kidneys", "Lungs", "Intestines"], "c": 1},
        {"q": "What is a placebo?", "opts": ["A powerful drug", "An inactive substance used as a control in drug trials", "A type of antibiotic", "A hormone replacement drug"], "c": 1},
        {"q": "The study of harmful effects of substances on living organisms is:", "opts": ["Pharmacology", "Toxicology", "Immunology", "Microbiology"], "c": 1},
        {"q": "A drug's 'half-life' refers to:", "opts": ["Time for the drug to reach maximum effect", "Time for the drug concentration to reduce by 50%", "The shelf life of the drug", "Time needed to manufacture the drug"], "c": 1},
        {"q": "Which regulatory body approves drugs in India?", "opts": ["WHO", "USFDA", "CDSCO (Central Drugs Standard Control Organisation)", "ICMR"], "c": 2},
        {"q": "Penicillin is an example of a:", "opts": ["Analgesic", "Antifungal", "Antibiotic", "Antihistamine"], "c": 2},
        {"q": "What is the function of excipients in a tablet?", "opts": ["They are the active drug", "They help deliver the drug without pharmacological action", "They increase drug toxicity", "They replace the active ingredient"], "c": 1},
        {"q": "Sublingual administration means the drug is taken:", "opts": ["Injected under the skin", "Placed under the tongue", "Applied to the skin", "Inhaled through the nose"], "c": 1},
        {"q": "A hydrophilic drug is:", "opts": ["Water-fearing", "Fat-loving", "Water-loving", "Acid-resistant"], "c": 2},
        {"q": "The therapeutic window of a drug refers to:", "opts": ["The time the drug works", "The dose range between therapeutic effect and toxicity", "The manufacturing process", "The colour of the drug"], "c": 1},
    ],

    "law": [
        {"q": "The Constitution of India came into force on:", "opts": ["15 August 1947", "26 January 1950", "26 November 1949", "2 October 1950"], "c": 1},
        {"q": "Which article of the Indian Constitution abolishes untouchability?", "opts": ["Article 14", "Article 17", "Article 21", "Article 32"], "c": 1},
        {"q": "FIR stands for:", "opts": ["First Investigation Report", "First Information Report", "Final Inquiry Report", "Formal Information Record"], "c": 1},
        {"q": "The Supreme Court of India has its seat in:", "opts": ["Mumbai", "Kolkata", "New Delhi", "Chennai"], "c": 2},
        {"q": "Which writ is issued to prevent a lower court from exceeding its jurisdiction?", "opts": ["Habeas Corpus", "Mandamus", "Certiorari", "Prohibition"], "c": 3},
        {"q": "Habeas Corpus means:", "opts": ["You shall have the body (to bring a person before court)", "Let justice be done", "Command to perform a duty", "By what authority"], "c": 0},
        {"q": "The right to equality is enshrined in Article:", "opts": ["Article 12–18", "Article 14–18", "Article 19–22", "Article 25–28"], "c": 1},
        {"q": "CLAT is conducted for admission to:", "opts": ["IITs", "National Law Universities", "IIMs", "Medical colleges"], "c": 1},
        {"q": "IPC stands for:", "opts": ["Indian Penal Court", "Indian Penal Code", "Indian Policy Code", "Indian Prosecution Code"], "c": 1},
        {"q": "The concept of 'Separation of Powers' divides government into:", "opts": ["Central and state", "Legislature, Executive, Judiciary", "President, Prime Minister, Cabinet", "Police, Army, Navy"], "c": 1},
        {"q": "Legal aid is a right under which article?", "opts": ["Article 21", "Article 22", "Article 39A", "Article 44"], "c": 2},
        {"q": "Which article gives the President the power to declare a National Emergency?", "opts": ["Article 356", "Article 352", "Article 360", "Article 370"], "c": 1},
        {"q": "Lok Adalat is a form of:", "opts": ["Criminal court", "Alternate dispute resolution", "High Court bench", "Police arbitration"], "c": 1},
        {"q": "The Directive Principles of State Policy are:", "opts": ["Justiciable in courts", "Non-justiciable but fundamental to governance", "Enforceable like fundamental rights", "Part of the Preamble only"], "c": 1},
        {"q": "A 'tort' in law refers to:", "opts": ["A criminal act", "A civil wrong (non-contractual) for which the remedy is compensation", "A type of contract", "A constitutional violation"], "c": 1},
        {"q": "Which article gives every citizen the right to constitutional remedies?", "opts": ["Article 19", "Article 21", "Article 32", "Article 14"], "c": 2},
        {"q": "The principle of 'innocent until proven guilty' is part of:", "opts": ["Civil law", "Natural justice and criminal law", "Contract law", "Constitutional law only"], "c": 1},
        {"q": "PIL stands for:", "opts": ["Public Interest Legislation", "Public Interest Litigation", "Private Interest Litigation", "Public Inquiry Law"], "c": 1},
    ],

    "commerce": [
        {"q": "GDP stands for:", "opts": ["Gross Domestic Product", "General Development Plan", "Gross Development Product", "General Domestic Price"], "c": 0},
        {"q": "A balance sheet shows a company's:", "opts": ["Revenue and expenses", "Assets, liabilities, and equity at a point in time", "Cash flow over a period", "Profit over a year"], "c": 1},
        {"q": "RBI stands for:", "opts": ["Reserve Bank of India", "Regional Bank of India", "Rural Bank of India", "Registered Bank of India"], "c": 0},
        {"q": "Depreciation refers to:", "opts": ["Increase in asset value", "Decrease in asset value over time", "Company profit distribution", "Bank interest"], "c": 1},
        {"q": "SEBI regulates:", "opts": ["Banks", "Insurance companies", "Capital markets and stock exchanges", "Real estate"], "c": 2},
        {"q": "Which financial statement shows revenues and expenses over a period?", "opts": ["Balance sheet", "Cash flow statement", "Income statement (P&L)", "Equity statement"], "c": 2},
        {"q": "GST stands for:", "opts": ["General Sales Tax", "Goods and Services Tax", "Government Sales Tax", "Gross Service Tax"], "c": 1},
        {"q": "A bull market refers to:", "opts": ["Falling stock prices", "Rising stock prices and investor confidence", "Market with only bonds", "A crash in commodity prices"], "c": 1},
        {"q": "Working capital is calculated as:", "opts": ["Total assets − Total liabilities", "Current assets − Current liabilities", "Fixed assets − Long-term debt", "Revenue − Expenses"], "c": 1},
        {"q": "The CAT exam is required for admission to:", "opts": ["Law schools", "Medical colleges", "IIMs and top B-schools", "Engineering colleges"], "c": 2},
        {"q": "Inflation means:", "opts": ["Decrease in money supply", "Increase in general price levels over time", "Decrease in interest rates", "Increase in stock prices"], "c": 1},
        {"q": "Double-entry bookkeeping means:", "opts": ["Recording every transaction twice in the same account", "Every transaction has an equal debit and credit entry", "Maintaining two separate account books", "Auditing accounts twice a year"], "c": 1},
        {"q": "A debenture is a type of:", "opts": ["Share of ownership", "Long-term debt instrument issued by a company", "Government bond", "Fixed deposit"], "c": 1},
        {"q": "NIFTY 50 is associated with:", "opts": ["Bombay Stock Exchange (BSE)", "National Stock Exchange (NSE)", "RBI", "SEBI"], "c": 1},
        {"q": "Which of the following is NOT a current asset?", "opts": ["Cash", "Inventory", "Accounts receivable", "Land and buildings"], "c": 3},
        {"q": "Opportunity cost refers to:", "opts": ["The total cost of production", "The cost of the next best alternative forgone", "Fixed manufacturing cost", "Tax on income"], "c": 1},
        {"q": "An IPO (Initial Public Offering) is when a company:", "opts": ["Buys back its shares", "Offers shares to the public for the first time", "Merges with another company", "Pays its first dividend"], "c": 1},
        {"q": "The formula for calculating profit margin is:", "opts": ["Revenue / Net profit × 100", "Net profit / Revenue × 100", "Revenue − Cost × 100", "Cost / Net profit × 100"], "c": 1},
    ],

    "business": [
        {"q": "SWOT analysis stands for:", "opts": ["Strengths, Weaknesses, Opportunities, Threats", "Sales, Workforce, Outcomes, Targets", "Strategy, Work, Operations, Targets", "Strengths, Work, Opportunities, Timing"], "c": 0},
        {"q": "An entrepreneur is best described as:", "opts": ["A government employee", "Someone who creates and runs a new business, taking on financial risk", "A stock market investor", "A bank manager"], "c": 1},
        {"q": "ROI stands for:", "opts": ["Return on Investment", "Rate of Interest", "Revenue on Income", "Return on Inventory"], "c": 0},
        {"q": "Which management function involves setting goals and deciding how to achieve them?", "opts": ["Organising", "Leading", "Planning", "Controlling"], "c": 2},
        {"q": "The 4 Ps of Marketing are:", "opts": ["Product, Price, Place, Promotion", "People, Price, Plan, Promotion", "Product, Profit, Place, People", "Price, Plan, People, Promotion"], "c": 0},
        {"q": "KPI stands for:", "opts": ["Key Performance Indicator", "Key Process Integration", "Key Product Information", "Known Performance Index"], "c": 0},
        {"q": "A startup is defined as:", "opts": ["Any company older than 10 years", "A newly established business, typically with high-growth potential", "A government company", "A company that only sells products online"], "c": 1},
        {"q": "Which type of leadership style involves consulting team members before making decisions?", "opts": ["Autocratic", "Democratic/Participative", "Laissez-faire", "Transactional"], "c": 1},
        {"q": "Break-even point is when:", "opts": ["Revenue = Profit", "Revenue = Total costs (neither profit nor loss)", "Revenue > Total costs", "Revenue < Total costs"], "c": 1},
        {"q": "B2B stands for:", "opts": ["Business to Business", "Back to Basics", "Brand to Business", "Business to Buyer"], "c": 0},
        {"q": "Which of these is a primary function of Human Resource Management?", "opts": ["Setting product price", "Recruitment, training, and employee welfare", "Designing marketing campaigns", "Managing supply chains"], "c": 1},
        {"q": "A USP (Unique Selling Proposition) in business refers to:", "opts": ["The company's profit margin", "What makes a product or service different and better than competitors", "The company's HR policy", "The pricing strategy"], "c": 1},
        {"q": "Supply chain management involves:", "opts": ["Only managing suppliers", "The end-to-end process of producing and delivering goods from raw materials to the customer", "Only inventory management", "Only managing customer relations"], "c": 1},
        {"q": "An MOU (Memorandum of Understanding) is:", "opts": ["A legal binding contract", "A non-binding agreement that outlines intent to work together", "A financial statement", "A court order"], "c": 1},
        {"q": "Digital marketing primarily uses:", "opts": ["Television and radio", "Online platforms, social media, and the internet", "Newspapers and magazines", "Door-to-door sales"], "c": 1},
        {"q": "CRM stands for:", "opts": ["Customer Relationship Management", "Corporate Resource Management", "Customer Revenue Model", "Central Risk Management"], "c": 0},
        {"q": "Bootstrapping a business means:", "opts": ["Taking a large bank loan", "Funding the business using personal savings and revenue, without outside investment", "Going public on the stock market", "Taking venture capital funding"], "c": 1},
        {"q": "Working capital management ensures:", "opts": ["Long-term profitability", "The company can meet its short-term obligations", "Maximising shareholder wealth", "Reducing tax liability"], "c": 1},
    ],

    "arts": [
        {"q": "The Renaissance period in art began in which country?", "opts": ["France", "England", "Italy", "Germany"], "c": 2},
        {"q": "Who painted the Mona Lisa?", "opts": ["Michelangelo", "Raphael", "Leonardo da Vinci", "Caravaggio"], "c": 2},
        {"q": "Sociology is the study of:", "opts": ["The physical world", "Human society and social behaviour", "Animal behaviour", "Economic systems only"], "c": 1},
        {"q": "Which philosopher wrote 'The Republic'?", "opts": ["Aristotle", "Plato", "Socrates", "Descartes"], "c": 1},
        {"q": "The Indus Valley Civilisation is associated with cities like:", "opts": ["Patna and Varanasi", "Mohenjodaro and Harappa", "Delhi and Agra", "Madurai and Thanjavur"], "c": 1},
        {"q": "Which literary device involves a comparison using 'like' or 'as'?", "opts": ["Metaphor", "Simile", "Alliteration", "Hyperbole"], "c": 1},
        {"q": "Psychology is defined as the study of:", "opts": ["Social institutions", "Mind and behaviour", "Economic patterns", "Political systems"], "c": 1},
        {"q": "The Bhakti movement in India was primarily a:", "opts": ["Political revolution", "Religious and spiritual reform movement", "Military campaign", "Trade movement"], "c": 1},
        {"q": "Macroeconomics studies:", "opts": ["Individual consumer behaviour", "The economy as a whole — national income, inflation, employment", "Single firm decision-making", "Pricing of individual goods"], "c": 1},
        {"q": "The Mughal Empire was founded by:", "opts": ["Akbar", "Humayun", "Babur", "Shah Jahan"], "c": 2},
        {"q": "Which language family does Sanskrit belong to?", "opts": ["Dravidian", "Sino-Tibetan", "Indo-European", "Austro-Asiatic"], "c": 2},
        {"q": "A thesis statement in an essay:", "opts": ["Summarises the conclusion", "States the main argument or position of the essay", "Lists all the evidence used", "Introduces background information only"], "c": 1},
        {"q": "Impressionism in art focuses on:", "opts": ["Precise realistic detail", "Capturing light and fleeting moments through loose brushwork", "Religious themes only", "Political commentary"], "c": 1},
        {"q": "The Gandhara school of art was influenced by:", "opts": ["Chinese art", "Persian art", "Greek-Hellenistic art", "Roman art only"], "c": 2},
        {"q": "Which of these is a form of classical Indian dance?", "opts": ["Ballet", "Bharatanatyam", "Waltz", "Flamenco"], "c": 1},
        {"q": "The concept of 'gender' in social science refers to:", "opts": ["Biological sex only", "Socially constructed roles, behaviours, and identities associated with being male, female, or non-binary", "Physical characteristics only", "Legal identity"], "c": 1},
        {"q": "George Orwell's novel '1984' is a critique of:", "opts": ["Capitalism", "Totalitarianism and surveillance states", "Colonialism", "Environmental destruction"], "c": 1},
        {"q": "UPSC (Union Public Service Commission) conducts which examination?", "opts": ["JEE", "NEET", "Civil Services Examination (IAS/IPS/IFS)", "CLAT"], "c": 2},
    ],

    "science": [
        {"q": "The atomic number of Carbon is:", "opts": ["6", "12", "8", "14"], "c": 0},
        {"q": "Which scientist proposed the theory of general relativity?", "opts": ["Isaac Newton", "Albert Einstein", "Niels Bohr", "Max Planck"], "c": 1},
        {"q": "Photosynthesis converts light energy into:", "opts": ["Mechanical energy", "Chemical energy (glucose)", "Electrical energy", "Thermal energy"], "c": 1},
        {"q": "The speed of light in a vacuum is approximately:", "opts": ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "3 × 10⁴ m/s"], "c": 1},
        {"q": "DNA replication produces:", "opts": ["One original and one new strand", "Two identical double strands (semi-conservative)", "Two entirely new strands", "One new complete molecule"], "c": 1},
        {"q": "The periodic table is arranged by increasing:", "opts": ["Atomic mass", "Atomic number", "Electronegativity", "Density"], "c": 1},
        {"q": "Which organelle is known as the powerhouse of the cell?", "opts": ["Nucleus", "Ribosome", "Mitochondria", "Golgi apparatus"], "c": 2},
        {"q": "Newton's law of gravitation states that gravitational force is:", "opts": ["Proportional to distance", "Inversely proportional to the square of distance", "Independent of mass", "Inversely proportional to mass"], "c": 1},
        {"q": "KVPY is a scholarship for students interested in pursuing:", "opts": ["Engineering", "Basic sciences (physics, chemistry, biology, maths)", "Medicine", "Law"], "c": 1},
        {"q": "Which type of bond involves the sharing of electrons?", "opts": ["Ionic bond", "Covalent bond", "Metallic bond", "Hydrogen bond"], "c": 1},
        {"q": "The study of heredity and genes is called:", "opts": ["Ecology", "Physiology", "Genetics", "Taxonomy"], "c": 2},
        {"q": "Entropy in thermodynamics measures:", "opts": ["Energy input", "Disorder or randomness in a system", "Temperature", "Pressure"], "c": 1},
        {"q": "Which instrument is used to measure electric current?", "opts": ["Voltmeter", "Ammeter", "Barometer", "Spectrometer"], "c": 1},
        {"q": "The SI unit of frequency is:", "opts": ["Decibel", "Hertz", "Watt", "Joule"], "c": 1},
        {"q": "Which is the most abundant element in Earth's crust?", "opts": ["Silicon", "Iron", "Oxygen", "Aluminium"], "c": 2},
        {"q": "A catalyst in a chemical reaction:", "opts": ["Gets consumed by the reaction", "Speeds up the reaction without being permanently changed", "Slows the reaction", "Increases the activation energy"], "c": 1},
        {"q": "IISER institutions focus on:", "opts": ["Engineering education", "Medical education", "Integrated science education and research", "Law education"], "c": 2},
        {"q": "The Heisenberg Uncertainty Principle states:", "opts": ["Energy is conserved", "You cannot precisely know both the position and momentum of a particle simultaneously", "Matter and energy are interchangeable", "Entropy always increases"], "c": 1},
    ],

    "technology": [
        {"q": "HTML stands for:", "opts": ["Hyper Text Markup Language", "High Text Markup Language", "Hyperlink Text Management Language", "Home Tool Markup Language"], "c": 0},
        {"q": "Which data structure uses LIFO (Last In, First Out)?", "opts": ["Queue", "Stack", "Linked list", "Tree"], "c": 1},
        {"q": "Machine learning is a branch of:", "opts": ["Mechanical engineering", "Artificial Intelligence", "Database management", "Network security"], "c": 1},
        {"q": "What does SQL stand for?", "opts": ["Sequential Query Language", "Structured Query Language", "System Query Language", "Standard Query Language"], "c": 1},
        {"q": "Binary number 1010 equals which decimal?", "opts": ["8", "10", "12", "14"], "c": 1},
        {"q": "An operating system manages:", "opts": ["Only file storage", "Hardware resources and provides services to software", "Internet connectivity only", "User interface design only"], "c": 1},
        {"q": "Encryption is used to:", "opts": ["Speed up data transfer", "Compress data", "Protect data by converting it to an unreadable format", "Store data permanently"], "c": 2},
        {"q": "Cloud computing means:", "opts": ["Computing using weather-related technology", "Storing and accessing data over the internet instead of local hardware", "Wireless networking", "A type of graphics processing"], "c": 1},
        {"q": "Which of these is NOT a programming language?", "opts": ["Python", "Java", "Linux", "C++"], "c": 2},
        {"q": "A firewall is used to:", "opts": ["Cool down servers", "Monitor and control incoming/outgoing network traffic", "Speed up the internet", "Store user passwords"], "c": 1},
        {"q": "What is the time complexity of binary search?", "opts": ["O(n)", "O(n²)", "O(log n)", "O(1)"], "c": 2},
        {"q": "IoT stands for:", "opts": ["Internet of Things", "Integration of Technology", "Index of Tools", "Interface of Technology"], "c": 0},
        {"q": "Which company developed the Android operating system?", "opts": ["Apple", "Microsoft", "Google", "Samsung"], "c": 2},
        {"q": "A CPU's 'clock speed' refers to:", "opts": ["The size of the processor", "How many instructions per second the CPU can process", "The memory capacity", "The number of cores"], "c": 1},
        {"q": "Agile methodology in software development emphasises:", "opts": ["Rigid planning upfront", "Iterative development and collaboration with frequent feedback", "Waterfall sequential phases", "Documentation above all else"], "c": 1},
        {"q": "What does RAM stand for?", "opts": ["Random Access Memory", "Read Access Module", "Rapid Access Memory", "Read Anytime Memory"], "c": 0},
        {"q": "A relational database organises data into:", "opts": ["Hierarchical trees", "Tables with rows and columns", "Unstructured files", "Key-value pairs only"], "c": 1},
        {"q": "Blockchain technology is best known for:", "opts": ["Cloud storage", "Social networking", "Decentralised and tamper-resistant record keeping", "Email encryption"], "c": 2},
    ],

    "teaching": [
        {"q": "Bloom's Taxonomy is a framework for:", "opts": ["School architecture design", "Classifying educational learning objectives", "Student financial aid", "Teacher salary structure"], "c": 1},
        {"q": "Which teaching method involves students actively engaging in problem-solving rather than passive listening?", "opts": ["Lecture method", "Activity-based learning", "Rote learning", "Dictation method"], "c": 1},
        {"q": "NEP 2020 stands for:", "opts": ["National Education Policy 2020", "New Examination Pattern 2020", "National Examination Panel 2020", "National Education Programme 2020"], "c": 0},
        {"q": "Formative assessment is used to:", "opts": ["Grade students at the end of the year", "Monitor student learning during the learning process and provide feedback", "Rank students against each other", "Award certificates"], "c": 1},
        {"q": "Which of these is a characteristic of inclusive education?", "opts": ["Separating students by ability", "Excluding children with disabilities from mainstream classrooms", "Teaching all students together regardless of differences", "Only providing education to academically strong students"], "c": 2},
        {"q": "CTET stands for:", "opts": ["Central Teacher Eligibility Test", "Central Training and Education Test", "Certified Teacher Examination Test", "Central Teaching Efficiency Test"], "c": 0},
        {"q": "Multiple Intelligence Theory was proposed by:", "opts": ["Jean Piaget", "Howard Gardner", "Lev Vygotsky", "B.F. Skinner"], "c": 1},
        {"q": "The Zone of Proximal Development (ZPD) was introduced by:", "opts": ["Howard Gardner", "Jean Piaget", "Lev Vygotsky", "Jerome Bruner"], "c": 2},
        {"q": "A lesson plan helps teachers to:", "opts": ["Avoid teaching", "Organise and structure learning objectives and activities for a class", "Focus only on textbooks", "Set student grades"], "c": 1},
        {"q": "What is pedagogy?", "opts": ["The study of children's health", "The method and practice of teaching", "School administrative policy", "Curriculum design only"], "c": 1},
        {"q": "Constructivism in education suggests that:", "opts": ["Knowledge is transferred directly from teacher to student", "Students actively construct their own understanding through experience", "Rote memorisation is the best way to learn", "The curriculum should never change"], "c": 1},
        {"q": "Which type of question encourages critical thinking?", "opts": ["Yes/No questions", "Multiple-choice with only one obvious answer", "Open-ended questions requiring analysis and reasoning", "Fill-in-the-blank questions"], "c": 2},
        {"q": "Right to Education Act (RTE) in India ensures free education for children of age:", "opts": ["6–14 years", "3–12 years", "5–18 years", "6–18 years"], "c": 0},
        {"q": "Summative assessment evaluates:", "opts": ["Day-to-day learning progress", "Learning at the end of an instructional unit to measure what students have learned", "Teacher performance", "School infrastructure"], "c": 1},
        {"q": "Which of these promotes 21st-century skills in students?", "opts": ["Only textbook learning", "Project-based learning, collaboration, and digital literacy", "Rote memorisation of facts", "Competitive ranking examinations only"], "c": 1},
    ],

    "design": [
        {"q": "What does the 'Rule of Thirds' refer to in design?", "opts": ["Using three colours maximum", "Dividing a composition into a 3×3 grid to place key elements at intersections", "Using three fonts in a design", "Thirds of the page should be blank"], "c": 1},
        {"q": "CMYK colour model is used in:", "opts": ["Digital screens", "Print design", "Photography lighting", "Web design"], "c": 1},
        {"q": "RGB stands for:", "opts": ["Red, Green, Blue", "Red, Grey, Black", "Ratio, Green, Brightness", "Red, Gold, Black"], "c": 0},
        {"q": "Typography is the art of:", "opts": ["Drawing illustrations", "Arranging text to make it readable and visually appealing", "Creating 3D models", "Colour mixing"], "c": 1},
        {"q": "UX design focuses on:", "opts": ["The visual appearance of a product", "The overall experience and usability for the user", "Marketing strategy", "Technical programming"], "c": 1},
        {"q": "NID DAT is the entrance test for:", "opts": ["National Institute of Design", "National Institute of Drama", "National Industrial Design", "National Institute of Defence"], "c": 0},
        {"q": "A vector graphic is:", "opts": ["Made of pixels and loses quality when enlarged", "Made of mathematical paths and scales without losing quality", "A type of photograph", "A 3D rendering format"], "c": 1},
        {"q": "In interior design, 'ergonomics' refers to:", "opts": ["Colour selection", "Designing spaces and furniture to fit human body and behaviour", "Lighting only", "Material cost calculation"], "c": 1},
        {"q": "The Bauhaus movement is associated with:", "opts": ["Baroque art", "Combining fine arts, crafts, and design in a modernist approach", "Abstract expressionism", "Impressionist painting"], "c": 1},
        {"q": "Which software is primarily used for vector graphics and logo design?", "opts": ["Photoshop", "Illustrator", "Premiere Pro", "After Effects"], "c": 1},
        {"q": "White space in design:", "opts": ["Is wasted space", "Reduces readability", "Improves readability and guides the viewer's eye", "Should be avoided"], "c": 2},
        {"q": "A mood board is used in design to:", "opts": ["Calculate project costs", "Gather visual references and establish the direction of a design project", "Test user experience", "Finalise technical specifications"], "c": 1},
        {"q": "NATA is required for admission to:", "opts": ["Design colleges", "Architecture colleges", "Engineering colleges", "Fine arts colleges"], "c": 1},
        {"q": "The primary colours in traditional art are:", "opts": ["Red, Yellow, Blue", "Red, Green, Blue", "Cyan, Magenta, Yellow", "Orange, Purple, Green"], "c": 0},
        {"q": "Kerning in typography refers to:", "opts": ["The height of letters", "The spacing between specific pairs of letters", "The weight/boldness of a font", "The size of letters in points"], "c": 1},
    ],

    "government": [
        {"q": "Which examination is required to become an IAS officer?", "opts": ["GATE", "UPSC Civil Services Examination", "CAT", "CLAT"], "c": 1},
        {"q": "The Planning Commission of India was replaced by:", "opts": ["Finance Commission", "NITI Aayog", "Election Commission", "CAG"], "c": 1},
        {"q": "Which article of the Indian Constitution deals with the duties of citizens (Fundamental Duties)?", "opts": ["Article 12–35", "Article 51A", "Article 300A", "Article 19"], "c": 1},
        {"q": "Rajya Sabha is also known as:", "opts": ["House of the People", "Council of States", "State Legislative Assembly", "Supreme Parliament"], "c": 1},
        {"q": "The Election Commission of India is:", "opts": ["Under the Prime Minister's Office", "A constitutional body that conducts free and fair elections", "A parliamentary committee", "Appointed by the Supreme Court"], "c": 1},
        {"q": "Which Amendment introduced Panchayati Raj institutions into the Constitution?", "opts": ["42nd Amendment", "44th Amendment", "73rd Amendment", "86th Amendment"], "c": 2},
        {"q": "MPSC is the state-level service commission for:", "opts": ["Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya"], "c": 1},
        {"q": "The Consolidated Fund of India requires parliamentary approval for:", "opts": ["No expenditure", "All expenditures from it", "Only defence expenditure", "Only salary payments"], "c": 1},
        {"q": "An IPS officer works in:", "opts": ["Foreign diplomatic service", "Indian Police Service — maintaining law and order", "Revenue department", "Income Tax department"], "c": 1},
        {"q": "Which article gives Parliament the power to amend the Constitution?", "opts": ["Article 13", "Article 32", "Article 368", "Article 356"], "c": 2},
        {"q": "The UPSC exam has three stages:", "opts": ["Written, Oral, Practical", "Preliminary, Mains, Personality Test (Interview)", "Aptitude, Group Discussion, Interview", "Written, Physical, Medical"], "c": 1},
        {"q": "The Comptroller and Auditor General (CAG) audits:", "opts": ["Private companies", "All accounts of the Union and State governments", "Stock market transactions", "Reserve Bank of India accounts"], "c": 1},
        {"q": "Which article deals with 'Right to Life and Personal Liberty'?", "opts": ["Article 14", "Article 19", "Article 21", "Article 25"], "c": 2},
        {"q": "What is the minimum age to become a Member of Parliament (Lok Sabha) in India?", "opts": ["21 years", "25 years", "30 years", "35 years"], "c": 1},
        {"q": "The Governor of a state is appointed by:", "opts": ["Chief Minister", "State legislature", "President of India", "Prime Minister directly"], "c": 2},
    ],

    "architecture": [
        {"q": "NATA (National Aptitude Test in Architecture) is conducted by:", "opts": ["NTA", "AICTE", "Council of Architecture", "UGC"], "c": 2},
        {"q": "The Golden Ratio (approximately 1.618) in architecture refers to:", "opts": ["A tax applied to construction", "A proportional relationship considered aesthetically pleasing", "The cost-to-area ratio", "The maximum height-to-width ratio for buildings"], "c": 1},
        {"q": "Which architectural style is characterised by pointed arches and ribbed vaults?", "opts": ["Baroque", "Romanesque", "Gothic", "Modernist"], "c": 2},
        {"q": "Load-bearing walls in a structure are designed to:", "opts": ["Only partition spaces", "Transfer loads from the roof and floors to the foundation", "Provide aesthetic appeal", "Allow flexible interior layouts"], "c": 1},
        {"q": "AutoCAD is primarily used in architecture for:", "opts": ["3D rendering only", "Computer-aided drafting and design", "Project cost estimation", "Soil testing"], "c": 1},
        {"q": "The Taj Mahal is an example of which architectural style?", "opts": ["Dravidian", "Mughal", "Colonial British", "Rajput"], "c": 1},
        {"q": "A cantilever is a structural element that:", "opts": ["Is supported at both ends", "Extends horizontally and is anchored at only one end", "Forms an arch shape", "Only works underground"], "c": 1},
        {"q": "Passive solar design in architecture aims to:", "opts": ["Maximise air conditioning use", "Use the building's orientation and materials to naturally heat and cool spaces", "Reduce natural lighting", "Increase energy consumption"], "c": 1},
        {"q": "Which architect designed the Lotus Temple in New Delhi?", "opts": ["Charles Correa", "Fariborz Sahba", "Balkrishna Doshi", "Hafeez Contractor"], "c": 1},
        {"q": "Floor Area Ratio (FAR) determines:", "opts": ["The height of a building only", "The ratio of total floor area of a building to the area of the plot", "The cost per square foot", "The number of apartments allowed"], "c": 1},
        {"q": "Sustainable architecture focuses on:", "opts": ["Maximising building size", "Designing buildings that minimise environmental impact and use resources efficiently", "Using only traditional materials", "Avoiding natural lighting"], "c": 1},
        {"q": "Which material has the highest compressive strength and is commonly used in foundations?", "opts": ["Wood", "Glass", "Concrete", "Aluminium"], "c": 2},
        {"q": "A site plan shows:", "opts": ["Interior room layout only", "The building's position on the plot, roads, and surroundings from above", "Elevation of the building front", "Structural steel plans"], "c": 1},
        {"q": "BIM (Building Information Modelling) is used in modern architecture to:", "opts": ["Only create 2D drawings", "Create intelligent 3D models that contain all building data for design and construction", "Calculate only structural loads", "Replace site visits"], "c": 1},
        {"q": "Vernacular architecture refers to:", "opts": ["Architecture in foreign countries", "Buildings designed using local materials, traditions, and climate considerations", "Only modern buildings", "Only government buildings"], "c": 1},
    ],
}

# Fallback for any career not in the bank — use a general aptitude set
GENERAL_QUESTIONS = [
    {"q": "If a train travels 360 km in 4 hours, what is its average speed?", "opts": ["80 km/h", "90 km/h", "100 km/h", "120 km/h"], "c": 1},
    {"q": "What is 15% of 800?", "opts": ["100", "110", "120", "130"], "c": 2},
    {"q": "Find the next number: 2, 4, 8, 16, ?", "opts": ["24", "28", "32", "36"], "c": 2},
    {"q": "If A can do a job in 10 days and B in 15 days, in how many days can they do it together?", "opts": ["5 days", "6 days", "7 days", "8 days"], "c": 1},
    {"q": "Which word is the odd one out? Apple, Mango, Carrot, Banana", "opts": ["Apple", "Mango", "Carrot", "Banana"], "c": 2},
    {"q": "A is the father of B. B is the sister of C. What is A to C?", "opts": ["Uncle", "Father", "Grandfather", "Brother"], "c": 1},
    {"q": "What is the area of a square with side 7 cm?", "opts": ["42 cm²", "49 cm²", "28 cm²", "14 cm²"], "c": 1},
    {"q": "If 5 pens cost ₹75, what do 8 pens cost?", "opts": ["₹100", "₹110", "₹120", "₹130"], "c": 2},
    {"q": "Choose the correct spelling:", "opts": ["Accomodation", "Accommodation", "Acommodation", "Accommodasion"], "c": 1},
    {"q": "If today is Wednesday, what day is it after 100 days?", "opts": ["Monday", "Tuesday", "Wednesday", "Friday"], "c": 3},
    {"q": "A clock shows 3:15. What is the angle between the hour and minute hand?", "opts": ["0°", "7.5°", "15°", "22.5°"], "c": 1},
    {"q": "Which is the largest planet in our solar system?", "opts": ["Saturn", "Neptune", "Jupiter", "Uranus"], "c": 2},
    {"q": "The average of 4, 8, 12, 16 is:", "opts": ["8", "10", "12", "14"], "c": 1},
    {"q": "RAM is used in computers for:", "opts": ["Permanent storage", "Temporary data storage while the CPU works", "Displaying graphics", "Connecting to the internet"], "c": 1},
    {"q": "What does UN stand for?", "opts": ["United Nations", "Universal Network", "Union of Nations", "United Networks"], "c": 0},
    {"q": "Simplify: 3(x + 4) = 21. What is x?", "opts": ["3", "7", "5", "9"], "c": 0},
    {"q": "Which country is the largest by area?", "opts": ["China", "USA", "Canada", "Russia"], "c": 3},
    {"q": "The synonym of 'benevolent' is:", "opts": ["Cruel", "Kind and generous", "Angry", "Indifferent"], "c": 1},
    {"q": "GST in India replaced how many indirect taxes?", "opts": ["5", "8", "12", "17"], "c": 3},
    {"q": "If a circle has a radius of 7 cm, its circumference is (π ≈ 22/7):", "opts": ["22 cm", "44 cm", "66 cm", "88 cm"], "c": 1},
]


def _offline_generate_questions(career_field: str) -> List[Dict]:
    """
    Return career-specific questions from the offline bank.
    Randomly selects NUM_QUESTIONS from the appropriate bank.
    """
    bank = QUESTION_BANKS.get(career_field)
    if not bank:
        # Try partial match (e.g. "architecture" contains "architect")
        cf_clean = career_field.lower().strip()
        for key in QUESTION_BANKS:
            if key in cf_clean or cf_clean in key:
                bank = QUESTION_BANKS[key]
                break

    # Second pass — keyword matching
    if not bank:
        cf_clean = career_field.lower().strip()
        keyword_map = {
            "architecture": ["architect"],
            "engineering":  ["engineer", "software", "hardware", "comput"],
            "medical":      ["doctor", "medical", "medicine", "mbbs"],
            "pharmacy":     ["pharma"],
            "law":          ["law", "legal"],
            "business":     ["business", "management", "mba"],
            "commerce":     ["commerce", "finance", "account"],
            "design":       ["design", "creat", "graphic", "ux", "animation"],
            "arts":         ["art", "humanities", "sociology", "psychology"],
            "teaching":     ["teach", "educat"],
            "science":      ["science", "research", "biolog", "chemist", "physic"],
            "technology":   ["tech", "data", "cyber", "it"],
            "government":   ["govern", "civil", "ias", "ips", "upsc"],
        }
        for bank_key, keywords in keyword_map.items():
            if any(kw in cf_clean for kw in keywords):
                bank = QUESTION_BANKS.get(bank_key)
                break

    if not bank:
        bank = GENERAL_QUESTIONS

    rng = random.Random(time.time_ns())
    pool = list(bank)
    rng.shuffle(pool)
    selected = pool[:NUM_QUESTIONS]

    # Fill from general if career bank has fewer than NUM_QUESTIONS
    if len(selected) < NUM_QUESTIONS:
        extra = [q for q in GENERAL_QUESTIONS if q not in selected]
        rng.shuffle(extra)
        selected += extra[:NUM_QUESTIONS - len(selected)]

    result = []
    for item in selected:
        opts = list(item["opts"])
        correct_text = opts[item["c"]]
        rng.shuffle(opts)
        result.append({
            "question": item["q"],
            "options":  opts,
            "correct":  opts.index(correct_text),
        })
    return result


# ── Gemini helpers ─────────────────────────────────────────────────────────────

def _get_response_text(response) -> str:
    if not response:
        return ""
    try:
        return response.text or ""
    except Exception:
        pass
    try:
        if response.candidates and len(response.candidates) > 0:
            parts = response.candidates[0].content.parts
            if parts:
                return getattr(parts[0], "text", "") or ""
    except Exception:
        pass
    return ""


_MODEL_FALLBACKS = [
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp",
    "gemini-1.5-flash-002",
    "gemini-1.5-flash",
    "gemini-1.0-pro",
    "gemini-pro",
]


def _parse_model_list(raw: str) -> List[str]:
    models = []
    for part in (raw or "").split(","):
        name = part.strip()
        if name and name not in models:
            models.append(name)
    return models


def _should_fallback_offline(e: Exception) -> bool:
    msg = (str(e) or "").lower()
    if "api key" in msg and ("leaked" in msg or "permission_denied" in msg or "permission denied" in msg):
        return True
    if "your api key was reported as leaked" in msg:
        return True
    if "permission denied" in msg or "permission_denied" in msg:
        return True
    if "api key" in msg and ("invalid" in msg or "expired" in msg):
        return True
    return False


GEMINI_Q_COUNT = 8   # Ask Gemini for 8 questions; rest come from offline bank


def _build_prompt(career_field: str) -> str:
    label = CAREER_FIELD_LABELS.get(career_field, career_field.capitalize())
    n = str(GEMINI_Q_COUNT)
    ex = '{"question":"...","options":["A","B","C","D"],"correct":0}'
    parts = [
        "Generate " + n + " MCQ questions for Indian students about the " + label + " career.",
        "Each question has exactly 4 options.",
        "Focus on real concepts and knowledge specific to " + label + ".",
        "Return ONLY a JSON array, no markdown.",
        "Format: " + ex,
        "where correct is the 0-based index.",
        "Generate " + n + " questions for: " + label,
    ]
    return " ".join(parts)

def _list_available_models():
    try:
        _configure_gemini()
        out = []
        for m in genai.list_models():
            if "generateContent" in (m.supported_generation_methods or []):
                out.append(m.name.replace("models/", ""))
        return out
    except Exception as e:
        return [f"Error: {e}"]


def generate_questions(career_field: str) -> list:
    """
    Generate NUM_QUESTIONS questions for the given career field.
    Uses Gemini if available; falls back to career-specific offline bank.
    """
    _configure_gemini()

    if not (settings.GEMINI_API_KEY or "").strip():
        print(f"[CareerTest] No API key — using offline bank for '{career_field}'")
        return _offline_generate_questions(career_field)

    prompt = _build_prompt(career_field)
    configured = _parse_model_list((getattr(settings, "GEMINI_MODEL", None) or "").strip())
    to_try = []
    for name in configured + _MODEL_FALLBACKS:
        if name and name not in to_try:
            to_try.append(name)

    for model_name in to_try:
        try:
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(
                prompt,
                generation_config={
                    "temperature": 0.85,
                    "max_output_tokens": 900,  # 8 questions need ~800 tokens max
                },
            )
            text = _get_response_text(response).strip()
            if not text:
                continue

            # Strip markdown fences if present
            if "```" in text:
                match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
                if match:
                    text = match.group(1)
            text = text.strip()

            data = json.loads(text)
            if not isinstance(data, list):
                continue

            result = []
            for item in data[:NUM_QUESTIONS]:
                if not isinstance(item, dict):
                    continue
                q    = item.get("question")
                opts = item.get("options")
                corr = item.get("correct")
                if not q or not isinstance(opts, list) or len(opts) != 4:
                    continue
                try:
                    c = int(corr)
                    if c < 0 or c > 3:
                        c = 0
                except (TypeError, ValueError):
                    c = 0
                result.append({
                    "question": str(q),
                    "options": [str(o) for o in opts],
                    "correct": c,
                })

            if len(result) >= 5:  # Got at least 5 good questions from Gemini
                print(f"[CareerTest] Gemini OK via {model_name} — {len(result)} AI questions, mixing with offline bank")
                # Mix Gemini questions with offline bank for full set of 15
                rng = random.Random(time.time_ns())
                offline = _offline_generate_questions(career_field)
                # Use all Gemini questions first, fill rest from offline
                combined = result + [q for q in offline if q not in result]
                rng.shuffle(combined[:len(result)])  # shuffle the AI ones
                return combined[:NUM_QUESTIONS]

        except Exception as e:
            err = str(e).lower()
            print(f"[CareerTest] {model_name} failed: {type(e).__name__}: {str(e)[:80]}")
            if _should_fallback_offline(e):
                break
            if "404" in err or "not found" in err or "not supported" in err:
                continue
            # quota / network — fall back to offline
            break

    print(f"[CareerTest] Gemini unavailable — using offline bank for '{career_field}'")
    return _offline_generate_questions(career_field)