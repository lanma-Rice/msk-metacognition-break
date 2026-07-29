window.MSK_DATA = {
  version: 1,
  categories: [
    {
      id: "know",
      label: "I Know It",
      shortLabel: "Know it",
      description: "I could explain the term in my own words or recognize how it is used.",
      level: 2,
      code: "K"
    },
    {
      id: "heard",
      label: "I've Heard It Before",
      shortLabel: "Heard it",
      description: "The term is familiar, but I am not ready to explain it.",
      level: 1,
      code: "H"
    },
    {
      id: "unknown",
      label: "I Don't Know It Yet",
      shortLabel: "Don't know it yet",
      description: "The term is unfamiliar or I am unsure what it means.",
      level: 0,
      code: "N"
    }
  ],

  terms: [
    {
      id: "prosthesis",
      label: "prosthesis",
      phase: "future",
      lecture: "Plan Terms",
      definition: "An artificial replacement for a missing body part.",
      breakdown: "prosthes/o (addition or replacement) + -is (condition or process)",
      syllables: "pros-THEE-sis"
    },
    {
      id: "scoliosis",
      label: "scoliosis",
      phase: "midpoint",
      lecture: "Objective Terms",
      definition: "An abnormal lateral curve of the spine.",
      breakdown: "scoli/o (crooked or bent) + -osis (abnormal condition)",
      syllables: "sko-lee-OH-sis"
    },
    {
      id: "atrophy",
      label: "atrophy",
      phase: "midpoint",
      lecture: "Subjective and Objective Terms",
      definition: "A decrease or loss of muscle mass; muscle wasting.",
      breakdown: "a- (without or decreased) + troph/o (development or nourishment) + -y (condition)",
      syllables: "AT-ro-fee"
    },
    {
      id: "arthroscopy",
      label: "arthroscopy",
      phase: "midpoint",
      lecture: "Objective Terms",
      definition: "Visual examination of the inside of a joint using a scope.",
      breakdown: "arthr/o (joint) + -scopy (visual examination)",
      syllables: "ar-THROS-ko-pee"
    },
    {
      id: "graphospasm",
      label: "graphospasm",
      phase: "midpoint",
      lecture: "Subjective Terms",
      definition: "Writer's cramp; an involuntary spasm associated with writing.",
      breakdown: "graph/o (writing) + spasm (involuntary contraction)",
      syllables: "GRAF-oh-spaz-um"
    },
    {
      id: "bradykinesia",
      label: "bradykinesia",
      phase: "midpoint",
      lecture: "Subjective Terms",
      definition: "Abnormally slow voluntary movement.",
      breakdown: "brady- (slow) + kines/o (movement) + -ia (condition)",
      syllables: "brad-ee-kih-NEE-zee-ah"
    },
    {
      id: "analgesic",
      label: "analgesic",
      phase: "future",
      lecture: "Plan Terms",
      definition: "A medication or substance that relieves pain.",
      breakdown: "an- (without) + alges/o (sensitivity to pain) + -ic (pertaining to)",
      syllables: "an-al-JEE-zik"
    },
    {
      id: "rice",
      label: "RICE",
      phase: "future",
      lecture: "Plan Terms",
      definition: "An abbreviation for rest, ice, compression, and elevation.",
      breakdown: "R = rest; I = ice; C = compression; E = elevation",
      syllables: "rice"
    },
    {
      id: "ostectomy",
      label: "ostectomy",
      phase: "future",
      lecture: "Plan Terms",
      definition: "Surgical removal of bone or part of a bone.",
      breakdown: "ost/o (bone) + -ectomy (surgical removal)",
      syllables: "os-TEK-to-mee"
    }
  ],

  soapItems: [
    {
      id: "soap1",
      statement: "The patient reports aching pain in the right knee after running.",
      answer: "subjective",
      explanation: "The patient is reporting a symptom, so this belongs in the subjective section."
    },
    {
      id: "soap2",
      statement: "The provider observes swelling over the medial joint line.",
      answer: "objective",
      explanation: "Swelling observed during an examination is an objective finding."
    },
    {
      id: "soap3",
      statement: "The patient says the knee feels stiff for about 30 minutes each morning.",
      answer: "subjective",
      explanation: "The stiffness and its duration are described by the patient."
    },
    {
      id: "soap4",
      statement: "An MRI shows a spiral fracture of the tibia.",
      answer: "objective",
      explanation: "An imaging result is observable evidence and belongs in the objective section."
    }
  ],

  helpfulActivities: [
    { id: "wordparts", label: "Breaking terms into word parts" },
    { id: "guidednotes", label: "Completing the guided notes" },
    { id: "lectureexamples", label: "The instructor's explanations and examples" },
    { id: "pronunciation", label: "Hearing and saying the terms aloud" },
    { id: "patientscenario", label: "The patient-description scenario" },
    { id: "soapsort", label: "Sorting subjective and objective information" },
    { id: "replay", label: "Replaying parts of the lectures" },
    { id: "other", label: "Another strategy" }
  ],

  challenges: [
    { id: "meaning", label: "Remembering what the terms mean" },
    { id: "wordparts", label: "Breaking unfamiliar terms into word parts" },
    { id: "pronunciation", label: "Pronouncing the terms" },
    { id: "soap", label: "Distinguishing subjective and objective information" },
    { id: "explain", label: "Explaining a term in my own words" },
    { id: "volume", label: "Keeping up with the number of new terms" },
    { id: "none", label: "Nothing is causing much difficulty right now" }
  ],

  strategies: [
    { id: "wordparts", label: "Break each unfamiliar term into word parts." },
    { id: "notes", label: "Add each unfamiliar term and a plain-language meaning to my notes." },
    { id: "say", label: "Say each term aloud several times and check the pronunciation." },
    { id: "patient", label: "Connect each term to a short patient example." },
    { id: "soap", label: "Decide where each term or statement belongs in a SOAP note." },
    { id: "replay", label: "Replay the relevant lecture section when a term is unclear." },
    { id: "practice", label: "Return to the vocabulary or pronunciation practice before moving on." }
  ],

  soapReviewItems: [
    {
      statement: "Patient reports a crackling sensation when bending the knee.",
      category: "Subjective",
      reason: "It is described by the patient."
    },
    {
      statement: "Crepitus is heard during knee flexion.",
      category: "Objective",
      reason: "The provider observes or hears the finding during examination."
    },
    {
      statement: "Patient says movement has become unusually slow.",
      category: "Subjective",
      reason: "The patient reports the change."
    },
    {
      statement: "The provider observes reduced movement speed while the patient buttons a shirt.",
      category: "Objective",
      reason: "The provider directly observes the movement."
    },
    {
      statement: "Patient reports loss of muscle size after wearing a cast.",
      category: "Subjective",
      reason: "The patient is describing a perceived change."
    },
    {
      statement: "The examination shows decreased calf circumference on the injured side.",
      category: "Objective",
      reason: "The difference is measured or observed during examination."
    }
  ]
};
