import type { BlogPost } from '../types/lablens';

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'cbc-complete-blood-count',
    title: 'Complete Blood Count (CBC): Parameters, Normal Ranges & Clinical Meaning',
    category: 'Hematology',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Complete Blood Count (CBC)',
    sampleType: 'EDTA Whole Blood (2 ml)',
    fastingRule: 'No fasting required',
    turnaround: '4–6 hours',
    summary:
      'A Complete Blood Count evaluates red blood cells, white blood cells, hemoglobin, hematocrit, and platelets to screen for anemia, infection, and clotting disorders.',
    sections: [
      {
        heading: 'What a CBC Measures',
        body: [
          'CBC is the foundational hematology panel ordered across routine checkups, fever evaluations, and pre-surgical clearances. Automated five-part hematology analyzers quantify cell counts and red cell indices simultaneously.',
        ],
        bullets: [
          'Hemoglobin (Hb) & RBC Count: Oxygen-carrying capacity and anemia screening.',
          'MCV, MCH, MCHC & RDW: Differentiate iron-deficiency microcytic anemia from B12/folate macrocytic anemia.',
          'Total & Differential WBC Count: Neutrophils, lymphocytes, monocytes, eosinophils, and basophils.',
          'Platelet Count & MPV: Essential in viral fevers like dengue and bleeding evaluations.',
        ],
      },
      {
        heading: 'Preparation & Sample Guidelines',
        body: [
          'You do not need to fast before a CBC test. Stay well hydrated so venous collection is comfortable, and inform the phlebotomist if you take anticoagulants.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I drink water before a CBC blood test?',
        a: 'Yes, plain water is encouraged and does not alter blood cell counts.',
      },
      {
        q: 'How quickly are CBC reports ready?',
        a: 'Digital reports are typically validated and released within 4 to 6 hours of sample arrival.',
      },
    ],
  },
  {
    slug: 'fasting-rules-blood-test',
    title: 'Blood Test Fasting Rules: Exact Hours, Water Intake & Medication Tips',
    category: 'Patient Prep',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Lablens Essential Full Body Checkup',
    sampleType: 'Varies by ordered panel',
    fastingRule: '8–12 hours overnight fasting for metabolic panels',
    turnaround: 'Same day',
    summary:
      'Knowing which tests require overnight fasting—and what breaks a fast—prevents inaccurate glucose, triglyceride, and iron readings.',
    sections: [
      {
        heading: 'Tests That Strictly Require Fasting',
        body: [
          'Post-meal glucose surges and dietary chylomicrons distort baseline metabolic assays. Schedule fasting draws between 6:30 AM and 9:30 AM after an overnight fast.',
        ],
        bullets: [
          'Fasting Blood Sugar (FBS) & Fasting Insulin: 8–10 hours fasting.',
          'Lipid Profile (Triglycerides, LDL, HDL): 10–12 hours fasting.',
          'Iron Studies / TIBC: 8–10 hours morning fasting.',
          'Full Body Checkups containing FBS or Lipid Profile: 10–12 hours fasting.',
        ],
      },
      {
        heading: 'What Is Permitted During a Fast',
        body: [
          'Plain water is completely safe and prevents dehydration. Avoid tea, black coffee, milk, fruit juice, chewing gum, and smoking until blood is drawn.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Should I take my morning blood pressure or thyroid tablet before fasting blood draw?',
        a: 'Take essential blood pressure medications with plain water unless your physician advises otherwise. For thyroid monitoring, many clinicians prefer drawing blood before your morning levothyroxine dose.',
      },
    ],
  },
  {
    slug: 'fbs-ppbs-blood-sugar',
    title: 'FBS & PPBS Blood Sugar Tests: Diagnosing Diabetes & Meal Timing',
    category: 'Diabetes & Metabolic',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Fasting Blood Sugar (FBS)',
    sampleType: 'Sodium Fluoride Plasma',
    fastingRule: '8–10 hrs fasting (FBS); 2 hrs post-meal (PPBS)',
    turnaround: '3–4 hours',
    summary:
      'Paired Fasting Blood Sugar (FBS) and Post-Prandial Blood Sugar (PPBS) capture both overnight hepatic glucose output and post-meal insulin response.',
    sections: [
      {
        heading: 'Standard Reference Thresholds',
        body: [
          'Normal fasting plasma glucose sits below 100 mg/dL, prediabetes spans 100–125 mg/dL, and 126 mg/dL or higher on repeat testing indicates diabetes.',
          'For PPBS, start the 2-hour timer from the first bite of your regular breakfast or lunch. Normal 2-hour post-meal glucose stays below 140 mg/dL.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does the 2-hour PPBS timer start from the first bite?',
        a: 'Standardized clinical guidelines define post-prandial clearance from meal initiation so serial comparisons stay consistent.',
      },
    ],
  },
  {
    slug: 'hba1c-glycosylated-hemoglobin',
    title: 'HbA1c Test Explained: 3-Month Average Glucose & Target Ranges',
    category: 'Diabetes & Metabolic',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'HbA1c (Glycosylated Hemoglobin)',
    sampleType: 'EDTA Whole Blood',
    fastingRule: 'No fasting required',
    turnaround: '4–6 hours',
    summary:
      'HbA1c measures glucose bound to hemoglobin over the 90–120 day lifespan of red blood cells, providing a stable long-term glycemic benchmark.',
    sections: [
      {
        heading: 'Interpreting HbA1c Percentages',
        body: [
          'Unlike fingerstick glucose, HbA1c is unaffected by yesterday’s dinner or morning stress.',
        ],
        bullets: [
          'Below 5.7%: Normal glycemic range.',
          '5.7% to 6.4%: Prediabetes / impaired glucose tolerance.',
          '6.5% or higher: Diagnostic threshold for diabetes mellitus.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can severe anemia affect HbA1c accuracy?',
        a: 'Yes, altered red blood cell turnover in hemolytic anemia or recent blood loss can skew HbA1c; clinicians pair it with FBS/fructosamine when needed.',
      },
    ],
  },
  {
    slug: 'lipid-profile-cholesterol',
    title: 'Lipid Profile Test: HDL, LDL, Triglycerides & Non-HDL Ratios',
    category: 'Cardiac & Vascular',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Lipid Profile (Total Cholesterol, HDL, LDL, TG)',
    sampleType: 'Serum (SST)',
    fastingRule: '10–12 hrs overnight fasting required',
    turnaround: '4–6 hours',
    summary:
      'A Lipid Profile measures Total Cholesterol, LDL, HDL, VLDL, and Triglycerides to assess atherosclerotic cardiovascular risk.',
    sections: [
      {
        heading: 'Key Lipid Markers',
        body: [
          'Triglycerides respond sharply to recent dietary fat and alcohol, which is why a 10–12 hour fast ensures accurate LDL calculation.',
        ],
        bullets: [
          'Total Cholesterol: Desirable < 200 mg/dL.',
          'LDL Cholesterol: Optimal < 100 mg/dL (lower targets for cardiac/diabetic patients).',
          'HDL Cholesterol: Protective >= 40 mg/dL (men) and >= 50 mg/dL (women).',
          'Triglycerides: Normal < 150 mg/dL.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How often should healthy adults check a Lipid Profile?',
        a: 'Every 12 months as part of preventive health screening, or every 3–6 months if tracking statin therapy.',
      },
    ],
  },
  {
    slug: 'thyroid-profile-t3-t4-tsh',
    title: 'Thyroid Profile (T3, T4, TSH): Hypothyroidism vs Hyperthyroidism Guide',
    category: 'Thyroid & Hormones',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Thyroid Profile Total (T3, T4, TSH)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '4–6 hours',
    summary:
      'Thyroid testing evaluates pituitary TSH feedback alongside circulating T3 and T4 hormones governing metabolism, energy, and heart rate.',
    sections: [
      {
        heading: 'Understanding TSH Feedback',
        body: [
          'TSH moves inversely to thyroid hormone output. Elevated TSH with low Free T4 points to primary hypothyroidism, while suppressed TSH with elevated T3/T4 indicates hyperthyroidism.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does biotin supplement interfere with thyroid tests?',
        a: 'High-dose biotin (hair/nail supplements) can interfere with certain immunoassays. Pause biotin for 48 hours before drawing TSH or Free T4.',
      },
    ],
  },
  {
    slug: 'liver-function-test-lft',
    title: 'Liver Function Test (LFT): Bilirubin, SGOT, SGPT & Albumin Explained',
    category: 'Liver & Kidney',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Liver Function Test (LFT - 11 Parameters)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No strict fasting; avoid alcohol 24 hrs prior',
    turnaround: '4–6 hours',
    summary:
      'LFT assesses liver enzyme leakage (AST/SGOT, ALT/SGPT, ALP, GGT), bilirubin clearance, and protein synthesis (albumin and globulin).',
    sections: [
      {
        heading: 'Core Enzyme & Protein Indicators',
        body: [
          'SGPT (ALT) is predominantly liver-specific and rises in fatty liver, viral hepatitis, or medication stress, while Alkaline Phosphatase and GGT highlight biliary tract obstruction.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can strenuous gym workouts raise SGOT?',
        a: 'Yes, intense resistance exercise releases AST (SGOT) from skeletal muscle. Avoid heavy workouts 24 hours prior to an LFT.',
      },
    ],
  },
  {
    slug: 'kidney-function-test-kft',
    title: 'Kidney Function Test (KFT / RFT): Creatinine, BUN, eGFR & Electrolytes',
    category: 'Liver & Kidney',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Kidney Function Test (KFT / RFT)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '4–6 hours',
    summary:
      'KFT evaluates glomerular filtration efficiency and metabolic waste clearance through Serum Creatinine, Blood Urea Nitrogen, Uric Acid, and eGFR.',
    sections: [
      {
        heading: 'Why Creatinine & eGFR Matter Together',
        body: [
          'Estimated Glomerular Filtration Rate (eGFR) adjusts raw serum creatinine for age and sex to stage kidney filtration capacity accurately.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does creatine supplementation affect serum creatinine?',
        a: 'High-dose oral creatine can mildly elevate serum creatinine without true kidney injury; disclose supplements to your doctor.',
      },
    ],
  },
  {
    slug: 'vitamin-d-25-oh',
    title: 'Vitamin D (25-OH) Test: Deficiency Symptoms, Levels & Supplementation',
    category: 'Vitamins & Minerals',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Vitamin D (25-Hydroxy Cholecalciferol)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '6–8 hours',
    summary:
      '25-Hydroxy Vitamin D is the clinical storage marker used to diagnose deficiency causing bone pain, muscle weakness, and low calcium absorption.',
    sections: [
      {
        heading: 'Clinical Status Cutoffs',
        body: [
          'Levels below 20 ng/mL represent deficiency, 20–29 ng/mL indicate insufficiency, and 30–100 ng/mL mark sufficient Vitamin D status.',
        ],
      },
    ],
    faqs: [
      {
        q: 'When should I re-test Vitamin D after starting supplements?',
        a: 'Re-check after 8 to 12 weeks of physician-guided supplementation to confirm steady-state response.',
      },
    ],
  },
  {
    slug: 'vitamin-b12-deficiency',
    title: 'Vitamin B12 Test: Neuropathy, Fatigue & Megaloblastic Anemia Screening',
    category: 'Vitamins & Minerals',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Vitamin B12 (Cyanocobalamin)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '6–8 hours',
    summary:
      'Vitamin B12 is vital for red blood cell maturation and myelin nerve protection; deficiency is common in vegetarian diets and long-term metformin or PPI use.',
    sections: [
      {
        heading: 'Common Clinical Signs',
        body: [
          'Tingling in hands or feet, memory fog, glossitis, and elevated MCV on CBC often prompt a Serum Vitamin B12 check.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Should Vitamin B12 and Vitamin D be tested together?',
        a: 'Yes, fatigue and musculoskeletal aches frequently overlap between B12 and Vitamin D deficiencies.',
      },
    ],
  },
  {
    slug: 'iron-studies-ferritin',
    title: 'Iron Studies & Serum Ferritin: Catching Early Iron Deficiency',
    category: 'Vitamins & Minerals',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Iron Studies (Serum Iron, TIBC, Transferrin Saturation)',
    sampleType: 'Serum (SST)',
    fastingRule: '8 hrs morning fasting preferred',
    turnaround: '6–8 hours',
    summary:
      'Serum Ferritin reflects stored iron reserves and drops long before hemoglobin falls, making it essential for diagnosing latent iron depletion.',
    sections: [
      {
        heading: 'Components of Iron Panel',
        body: [
          'Pairing Serum Iron, Total Iron Binding Capacity (TIBC), Transferrin Saturation, and Ferritin separates true iron deficiency from anemia of chronic inflammation.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why is a morning draw preferred for Serum Iron?',
        a: 'Serum iron undergoes diurnal variation and peaks in the morning; pause oral iron tablets for 24 hours before testing.',
      },
    ],
  },
  {
    slug: 'crp-c-reactive-protein',
    title: 'CRP (C-Reactive Protein) Test: Quantifying Acute & Chronic Inflammation',
    category: 'Inflammation & Immunity',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'C-Reactive Protein (CRP Quantitative)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '4–6 hours',
    summary:
      'CRP is an acute-phase liver protein that rises rapidly within hours of bacterial infection, tissue trauma, or autoimmune flares.',
    sections: [
      {
        heading: 'Standard CRP vs hs-CRP',
        body: [
          'Quantitative CRP tracks active infection or inflammatory severity (mg/L), while high-sensitivity CRP (hs-CRP) evaluates low-grade vascular risk below 3 mg/L.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does CRP identify the exact location of an infection?',
        a: 'No, CRP confirms systemic inflammation; doctors combine it with clinical history, CBC, or cultures to pinpoint the source.',
      },
    ],
  },
  {
    slug: 'esr-sedimentation-rate',
    title: 'ESR (Erythrocyte Sedimentation Rate): Role in Inflammation Monitoring',
    category: 'Hematology',
    readTime: '3 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Erythrocyte Sedimentation Rate (ESR)',
    sampleType: 'EDTA Whole Blood',
    fastingRule: 'No fasting required',
    turnaround: '3–4 hours',
    summary:
      'ESR measures how fast red blood cells settle in a vertical tube over one hour, acting as a supportive marker for chronic inflammatory conditions.',
    sections: [
      {
        heading: 'How ESR Complements CRP',
        body: [
          'While CRP rises and resolves quickly, ESR changes more gradually, helping monitor rheumatoid arthritis, temporal arteritis, and chronic infections.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can pregnancy or anemia raise ESR?',
        a: 'Yes, physiological anemia and elevated fibrinogen during pregnancy commonly elevate ESR without underlying pathology.',
      },
    ],
  },
  {
    slug: 'dengue-ns1-igm-igg',
    title: 'Dengue NS1 Antigen vs IgM/IgG: Picking the Right Day-Wise Test',
    category: 'Infectious Diseases',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Dengue NS1 Antigen + IgM/IgG Rapid',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '2–4 hours',
    summary:
      'Selecting NS1 antigen during days 1–5 of fever and IgM/IgG antibodies from day 5 onward prevents false-negative dengue screening.',
    sections: [
      {
        heading: 'Fever Timeline Testing Guide',
        body: [
          'Dengue NS1 viral protein circulates immediately at fever onset (days 1–5). IgM antibodies become reliably detectable after day 4–5, while IgG indicates prior exposure or secondary infection.',
          'Always monitor CBC platelet count and hematocrit alongside dengue serology.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why can Dengue IgM come back negative on Day 2 of fever?',
        a: 'The immune system typically needs 4 to 5 days to produce measurable IgM antibodies; use NS1 Antigen in early fever.',
      },
    ],
  },
  {
    slug: 'malaria-antigen-smear',
    title: 'Malaria Antigen & Peripheral Smear: Detecting P. vivax & P. falciparum',
    category: 'Infectious Diseases',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Malaria Parasite Antigen (Pf / Pv)',
    sampleType: 'EDTA Whole Blood',
    fastingRule: 'No fasting required',
    turnaround: '2–4 hours',
    summary:
      'Rapid malaria antigen tests identify Plasmodium falciparum and Plasmodium vivax proteins within hours, often paired with thick/thin blood smears.',
    sections: [
      {
        heading: 'When to Order Malaria Testing',
        body: [
          'Recommended for high-grade intermittent fever with chills, rigors, sweating, or recent travel in endemic regions.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Should malaria blood samples be drawn during a fever spike?',
        a: 'Any time is acceptable for rapid antigen detection, though drawing just as fever rises maximizes parasite visibility on microscopy.',
      },
    ],
  },
  {
    slug: 'typhoid-widal-typhidot',
    title: 'Typhoid Testing: Typhidot IgM vs Widal Test Accuracy',
    category: 'Infectious Diseases',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Typhidot IgM / IgG (Typhoid Rapid)',
    sampleType: 'Serum (SST)',
    fastingRule: 'No fasting required',
    turnaround: '3–4 hours',
    summary:
      'Comparing Typhidot IgM/IgG, Widal agglutination, and gold-standard blood cultures in persistent step-ladder fever evaluations.',
    sections: [
      {
        heading: 'Choosing the Right Assay',
        body: [
          'Blood culture remains definitive during week 1 of fever. Typhidot IgM offers higher specificity than single-titer Widal tests from day 4–5 onward.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can prior typhoid vaccination cause a positive Widal test?',
        a: 'Yes, baseline O and H antibody titers from prior vaccination or past infection can yield false positives on a single Widal test.',
      },
    ],
  },
  {
    slug: 'serum-uric-acid-gout',
    title: 'Serum Uric Acid Test: Gout Flares, Kidney Stones & Dietary Triggers',
    category: 'Liver & Kidney',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Serum Uric Acid',
    sampleType: 'Serum (SST)',
    fastingRule: 'No strict fasting required',
    turnaround: '4 hours',
    summary:
      'Uric acid is the end product of purine metabolism; elevated levels can crystallize in joints (gout) or form renal calculi.',
    sections: [
      {
        heading: 'Clinical Context',
        body: [
          'Typical reference intervals sit at 3.5–7.2 mg/dL for men and 2.6–6.0 mg/dL for women. Note that uric acid can transiently appear normal during an acute gout attack.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Which foods raise serum uric acid?',
        a: 'High-purine organ meats, shellfish, fructose-sweetened drinks, and beer increase uric acid production and reduce renal excretion.',
      },
    ],
  },
  {
    slug: 'serum-electrolytes-na-k-cl',
    title: 'Serum Electrolytes (Sodium, Potassium, Chloride): Hydration & Cardiac Rhythm',
    category: 'Liver & Kidney',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Serum Electrolytes (Na, K, Cl)',
    sampleType: 'Serum (Non-hemolyzed SST)',
    fastingRule: 'No fasting required',
    turnaround: '3–4 hours',
    summary:
      'Electrolytes maintain cellular fluid balance, nerve conduction, and cardiac muscle excitability across acute illness and chronic diuretic therapy.',
    sections: [
      {
        heading: 'Avoiding Hemolysis Artifacts',
        body: [
          'Because potassium concentrates inside red blood cells, gentle venipuncture without prolonged tourniquet tying prevents pseudohyperkalemia.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Who needs routine electrolyte monitoring?',
        a: 'Patients on diuretics, ACE inhibitors, kidney disease management, or recovering from severe vomiting and dehydration.',
      },
    ],
  },
  {
    slug: 'blood-group-rh-typing',
    title: 'Blood Group & Rh Typing: ABO Compatibility & Antenatal Importance',
    category: 'Hematology',
    readTime: '3 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Blood Group & Rh Factor',
    sampleType: 'EDTA Whole Blood',
    fastingRule: 'No fasting required',
    turnaround: '2–3 hours',
    summary:
      'Determines ABO blood group (A, B, AB, O) and Rhesus (D) antigen status for safe transfusions, surgery, and pregnancy care.',
    sections: [
      {
        heading: 'Why Rh Status Matters in Pregnancy',
        body: [
          'If an Rh-negative mother carries an Rh-positive fetus, timely Anti-D prophylaxis prevents hemolytic disease of the newborn.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does blood group ever change over a lifetime?',
        a: 'No, your inherited ABO and Rh group remains constant unless you undergo an allogeneic bone marrow transplant.',
      },
    ],
  },
  {
    slug: 'antenatal-care-anc-profile',
    title: 'Antenatal Care (ANC) Profile: Essential First-Trimester Blood Tests',
    category: 'Antenatal & Maternity',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Antenatal Care (ANC) First Trimester Profile',
    sampleType: 'EDTA + Serum + Urine',
    fastingRule: 'No fasting required',
    turnaround: '6–8 hours',
    summary:
      'A unified first-trimester screening checklist covering maternal anemia, blood group, thyroid balance, infectious serology, and urinary tract screening.',
    sections: [
      {
        heading: 'Standard ANC Panel Components',
        body: [
          'Early prenatal screening catches asymptomatic conditions like subclinical hypothyroidism, bacteriuria, or carrier infections early in gestation.',
        ],
        bullets: [
          'CBC & Blood Group / Rh Typing',
          'TSH (Pregnancy-trimester adjusted ranges)',
          'HIV I & II, HBsAg, HCV & VDRL Screening',
          'Urine Routine & Microscopy',
        ],
      },
    ],
    faqs: [
      {
        q: 'When is the ideal week for the first ANC blood panel?',
        a: 'Between 6 and 10 weeks of gestation during your initial obstetric registration visit.',
      },
    ],
  },
  {
    slug: 'pre-operative-surgical-profile',
    title: 'Pre-Operative Surgical Fitness Profile: Anesthesia & Coagulation Safety',
    category: 'Surgical & Coagulation',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Pre-Operative Surgical Fitness Profile',
    sampleType: 'EDTA + Citrate + Serum',
    fastingRule: 'No strict fasting unless FBS requested',
    turnaround: '4–6 hours',
    summary:
      'Pre-anesthetic laboratory clearance verifying hemoglobin reserve, clotting times (PT/INR, APTT), renal baseline, blood sugar, and viral serology.',
    sections: [
      {
        heading: 'Ensuring Smooth Surgical Clearance',
        body: [
          'Surgeons and anesthesiologists rely on pre-op labs within 7–14 days of planned procedures to prevent intraoperative bleeding or metabolic surprises.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How recent do pre-op lab reports need to be?',
        a: 'Most surgical centers accept pre-operative fitness reports dated within 14 days of the scheduled procedure.',
      },
    ],
  },
  {
    slug: 'pt-inr-coagulation-profile',
    title: 'PT / INR Test: Monitoring Warfarin Therapy & Liver Clotting Factors',
    category: 'Surgical & Coagulation',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Prothrombin Time (PT / INR)',
    sampleType: 'Sodium Citrate Plasma (Blue Top)',
    fastingRule: 'No fasting required',
    turnaround: '3–4 hours',
    summary:
      'Prothrombin Time and International Normalized Ratio standardize extrinsic clotting pathway evaluation for anticoagulant dosing and surgical readiness.',
    sections: [
      {
        heading: 'Why Tube Fill Accuracy Matters',
        body: [
          'Blue-top sodium citrate tubes require an exact 9:1 blood-to-anticoagulant ratio; underfilled tubes falsely prolong PT/INR.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is a normal INR for someone not on blood thinners?',
        a: 'Healthy adults without anticoagulant therapy typically have an INR between 0.8 and 1.1.',
      },
    ],
  },
  {
    slug: 'troponin-i-cardiac-marker',
    title: 'Troponin-I Test: Rapid Cardiac Injury Detection in Chest Pain',
    category: 'Cardiac & Vascular',
    readTime: '4 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Troponin-I Quantitative (Cardiac Marker)',
    sampleType: 'Serum / Heparin Plasma',
    fastingRule: 'STAT test; no fasting required',
    turnaround: '1–2 hours (STAT)',
    summary:
      'Cardiac Troponin-I is the gold-standard biomarker for detecting myocardial injury, rising within 3–6 hours of ischemic chest pain.',
    sections: [
      {
        heading: 'Emergency Warning',
        body: [
          'Anyone experiencing acute crushing chest pain, shortness of breath, or radiating arm/jaw pain should seek immediate emergency hospital care rather than waiting for home collection.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why do doctors repeat Troponin-I after 3 to 6 hours?',
        a: 'Serial measurements confirm whether troponin levels are rising or falling dynamically, distinguishing acute myocardial infarction from chronic elevation.',
      },
    ],
  },
  {
    slug: 'pcod-pcos-hormonal-panel',
    title: 'PCOD / PCOS Hormonal Panel: Day 2–3 Testing Window & Key Ratios',
    category: 'Women Health & Hormones',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'PCOD / PCOS Hormonal Evaluation Panel',
    sampleType: 'Serum + Fluoride',
    fastingRule: '8 hrs fasting; Day 2–3 of menstrual cycle',
    turnaround: '6–8 hours',
    summary:
      'Evaluating LH, FSH, Prolactin, Testosterone, TSH, and Fasting Insulin during the early follicular phase clarifies ovulatory and metabolic drivers of PCOS.',
    sections: [
      {
        heading: 'Timing Your Hormone Blood Draw',
        body: [
          'Baseline LH and FSH fluctuate across the cycle, so collecting between cycle Day 2 and Day 3 gives gynecologists clean diagnostic ratios.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What if periods are absent for over 60 days?',
        a: 'Your gynecologist can authorize a baseline hormone draw on any morning after ruling out pregnancy.',
      },
    ],
  },
  {
    slug: 'full-body-checkup-guide',
    title: 'Full Body Health Checkup: Choosing the Right Annual Preventive Panel',
    category: 'Full Body Checkup',
    readTime: '5 min read',
    updatedAt: 'December 2026',
    testQueryName: 'Lablens Essential Full Body Checkup (68 Parameters)',
    sampleType: 'EDTA + Serum + Fluoride + Urine',
    fastingRule: '10–12 hrs overnight fasting required',
    turnaround: 'Same day (6–10 hrs)',
    summary:
      'How to match a preventive screening package to your age, lifestyle, and family history without paying for redundant tests.',
    sections: [
      {
        heading: 'What Every Annual Checkup Should Include',
        body: [
          'An effective baseline panel evaluates hematology (CBC), glycemic trend (HbA1c + FBS), lipids, liver, kidney, and thyroid function in one morning draw.',
        ],
        bullets: [
          'Adults 20–35: Essential 68-parameter panel annually.',
          'Adults 35+ or with fatigue/family risk: Executive 86-parameter panel adding Vitamin D, B12, HbA1c, and Iron.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How many tubes of blood are drawn for a 68-parameter package?',
        a: 'Typically just 3 small color-coded vacuum tubes (EDTA, SST Serum, and Fluoride) totaling around 8–10 ml of blood.',
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
