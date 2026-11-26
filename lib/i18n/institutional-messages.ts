/**
 * Copy for the institutional view. English is the source shape; French mirrors it.
 */
export const institutionalEn = {
  empty: "Empty",
  notes: "Notes",
  collapse: "Collapse",
  banner:
    "Each lens is optional and independent. Use the ones that help you think about this segment.",
  selectPlaceholder: "Choose…",
  clearChoice: "Clear choice",
  removeEntry: "Remove {{label}}",
  openModule: "Open {{module}} ({{status}})",
  collapseModule: "Collapse {{module}} ({{status}})",
  pdfHeading: "Theoretical analysis",
  pdfIntro:
    "Optional notes attached to segments. Lenses with nothing recorded are left out of this document.",
  entries_one: "{{count}} entry",
  entries_other: "{{count}} entries",
  variation: {
    title: "Theory of variation",
    author: "Marton",
    question:
      "What do students need to discern, and how will variation help them discern it?",
    intro:
      "Describe what students should learn to discern, and how the segment varies the situation so that this aspect can become noticeable. A segment can include several variation patterns and several dimensions.",
    learningObject: "Learning object",
    learningObjectHint: "The concept or phenomenon students are meant to understand.",
    learningObjectPlaceholder: "e.g. equivalent fractions",
    criticalAspect: "Critical aspect",
    criticalAspectHint: "The specific aspect students must learn to discern.",
    criticalAspectPlaceholder: "e.g. the size of the parts, rather than how many parts are shaded",
    patternsTitle: "Variation patterns",
    patternsHint:
      "The pattern names the kind of variation. The dimensions below name what actually changes.",
    patternLabel: "Pattern {{n}}",
    addPattern: "Add pattern",
    emptyPatterns: "No variation pattern yet.",
    dimensionsTitle: "Dimensions of variation",
    dimensionsHint: "Each dimension says what changes, what stays fixed, and why that helps.",
    dimensionLabel: "Dimension {{n}}",
    addDimension: "Add dimension",
    emptyDimensions: "No dimension of variation yet.",
    whatVaries: "What varies?",
    whatVariesPlaceholder: "e.g. the number of shaded parts",
    invariant: "What remains invariant?",
    invariantPlaceholder: "e.g. the size of the whole",
    relevance: "Why is this variation pedagogically relevant?",
    relevancePlaceholder: "e.g. so students separate the count of pieces from the share of the whole",
    expectedDiscernment: "Expected student discernment",
    expectedDiscernmentHint: "What students should notice, distinguish, or understand.",
    expectedDiscernmentPlaceholder:
      "e.g. two fractions can look different and still name the same share",
    dimensions_one: "{{count}} dimension",
    dimensions_other: "{{count}} dimensions",
    patterns_one: "{{count}} pattern",
    patterns_other: "{{count}} patterns",
  },
  semiotic: {
    title: "Semiotic registers",
    author: "Duval",
    question:
      "Which representations are students working with, and how do they move between them?",
    intro:
      "Record the representations students work with in this segment, and each move from one representation to another. Add one transformation per move.",
    typeHint:
      "Treatment changes the representation inside the same register, such as rewriting an equation. Conversion changes the register itself, such as moving from a graph to an equation. No transformation means students stay with the representation already in front of them.",
    addTransformation: "Add transformation",
    transformationLabel: "Transformation {{n}}",
    sourceRegister: "Source register",
    targetRegister: "Target register",
    transformationType: "Transformation type",
    description: "Description",
    descriptionPlaceholder: "e.g. students rewrite a verbal statement as an equation",
    potentialDifficulties: "Potential difficulties",
    potentialDifficultiesPlaceholder:
      "e.g. reading the graph as a picture of the situation rather than as a relationship",
    expectedOutcome: "Expected outcome",
    expectedOutcomePlaceholder:
      "e.g. explain why the equation and the graph describe the same relationship",
    emptyList: "No representation transformation yet.",
    treatmentMismatch:
      "Treatment stays inside one register. The source and target you chose are different, so conversion may describe this move more closely.",
    conversionMismatch:
      "Conversion moves between registers. The source and target you chose are the same, so treatment may describe this move more closely.",
  },
  communicative: {
    title: "Communicative approaches",
    author: "Mortimer and Scott",
    question:
      "What kind of classroom discourse is taking place, and what is its pedagogical purpose?",
    intro:
      "Describe a stretch of classroom talk and the purpose you give it. A segment can contain several episodes, each with its own pattern.",
    dimensionsHint:
      "Interactive or non-interactive describes who takes part in the talk. Dialogic or authoritative describes whether several viewpoints stay in play, or one scientific account is being established. Choose one option in each group. The two choices are independent: an episode may be interactive and authoritative, or non-interactive and dialogic.",
    addEpisode: "Add episode",
    episodeLabel: "Episode {{n}}",
    interactionPattern: "Interaction pattern",
    communicativeApproach: "Communicative approach",
    primarySpeakers: "Primary speaker(s)",
    teacherIntention: "Teacher's communicative intention",
    movesTitle: "Discourse moves",
    movesHint: "Add each move you expect to use. A short note is optional.",
    addMove: "Add discourse move",
    moveLabel: "Move {{n}}",
    moveNote: "Note",
    moveNotePlaceholder: "e.g. ask a student to restate a peer's idea before responding",
    emptyMoves: "No discourse move yet.",
    expectedStudentContribution: "Expected student contribution",
    expectedStudentContributionPlaceholder:
      "e.g. students offer a reason, not only a yes or no",
    emptyList: "No communicative episode yet.",
  },
  misunderstandings: {
    title: "Misunderstandings and secondarisation",
    author: "",
    question:
      "What might students misunderstand about the intellectual purpose of the activity, and how will you help them move towards disciplinary thinking?",
    intro:
      "Describe a way students might miss the intellectual purpose of the activity, and how you will help them relate the task to the knowledge it is meant to build. Use this when that shift is part of your plan for the segment.",
    addEntry: "Add misunderstanding",
    entryLabel: "Misunderstanding {{n}}",
    description: "Potential misunderstanding",
    descriptionPlaceholder:
      "e.g. students treat the task as finishing the sheet rather than explaining the pattern",
    type: "Type of misunderstanding",
    expectedActivity: "Expected intellectual activity",
    primaryToSecondary: "Primary-to-secondary transition",
    primaryToSecondaryHint:
      "How students move from carrying out the task to reflecting on its disciplinary meaning.",
    primaryToSecondaryPlaceholder:
      "e.g. after comparing the cases, they name the rule the cases were chosen to show",
    scaffolding: "Teacher's scaffolding strategy",
    scaffoldingPlaceholder:
      "e.g. ask what the comparison is for, once the cases have been described",
    evidence: "Evidence of secondarisation",
    evidenceHint:
      "Something you could see or hear that shows students have grasped the intellectual purpose.",
    evidencePlaceholder:
      "e.g. a student explains why these cases were chosen, without being asked to finish another row",
    emptyList: "No anticipated misunderstanding yet.",
  },
  metacognition: {
    title: "Metacognition",
    author: "",
    question: "How will students monitor, evaluate and regulate their own learning?",
    intro:
      "Describe a moment when students plan, check, judge, or adjust their own learning. Note what will show that they are regulating the work, beyond retelling the steps they followed.",
    addEpisode: "Add episode",
    episodeLabel: "Episode {{n}}",
    phase: "Metacognitive phase",
    prompt: "Metacognitive prompt or activity",
    promptPlaceholder:
      "e.g. before you commit, what will you check against the question that was asked?",
    reflectionFocus: "Reflection focus",
    expectedAction: "Expected student action",
    evidence: "Evidence of metacognitive activity",
    evidencePlaceholder:
      "e.g. a student changes a strategy and says what the first attempt was missing",
    emptyList: "No metacognitive episode yet.",
  },
  options: {
    variationPattern: {
      contrast: "Contrast",
      generalisation: "Generalisation",
      separation: "Separation",
      fusion: "Fusion / simultaneous variation",
      other: "Other",
    },
    register: {
      naturalLanguage: "Natural language",
      symbolic: "Symbolic / algebraic",
      graphical: "Graphical",
      diagrammatic: "Diagrammatic / visual",
      tabular: "Tabular / numerical",
      geometric: "Geometric",
      physical: "Physical / concrete",
      other: "Other",
    },
    transformationType: {
      treatment: "Treatment",
      conversion: "Conversion",
      none: "No transformation",
    },
    interaction: {
      interactive: "Interactive",
      nonInteractive: "Non-interactive",
    },
    approach: {
      dialogic: "Dialogic",
      authoritative: "Authoritative",
    },
    speaker: {
      teacher: "Teacher",
      individualStudents: "Individual students",
      smallGroups: "Small groups",
      wholeClass: "Whole class",
      teacherAndStudents: "Teacher and students",
    },
    intention: {
      elicit: "Elicit students' ideas",
      explore: "Explore different viewpoints",
      challenge: "Challenge existing ideas",
      guide: "Guide towards scientific understanding",
      consolidate: "Consolidate / institutionalise knowledge",
      check: "Check understanding",
      other: "Other",
    },
    discourseMove: {
      questioning: "Questioning",
      rephrasing: "Rephrasing",
      challenging: "Challenging",
      evaluating: "Evaluating",
      explaining: "Explaining",
      summarising: "Summarising",
      other: "Other",
    },
    misunderstandingType: {
      task: "Task-focused misunderstanding",
      conceptual: "Conceptual misunderstanding",
      procedural: "Procedural misunderstanding",
      instructions: "Misinterpretation of instructions",
      everydayScientific: "Confusion between everyday and scientific meaning",
      other: "Other",
    },
    intellectualActivity: {
      observe: "Observe",
      describe: "Describe",
      compare: "Compare",
      explain: "Explain",
      interpret: "Interpret",
      conceptualise: "Conceptualise",
      generalise: "Generalise",
      argue: "Argue / justify",
      other: "Other",
    },
    phase: {
      planning: "Planning",
      monitoring: "Monitoring",
      evaluation: "Evaluation",
      regulation: "Regulation / adjustment",
    },
    reflectionFocus: {
      understanding: "Understanding",
      reasoning: "Reasoning",
      strategy: "Strategy",
      errors: "Errors",
      progress: "Progress towards the learning objective",
      other: "Other",
    },
    studentAction: {
      anticipate: "Anticipate",
      explainReasoning: "Explain their reasoning",
      checkUnderstanding: "Check their understanding",
      identifyError: "Identify an error",
      compareStrategies: "Compare strategies",
      adjust: "Adjust their approach",
      selfAssess: "Self-assess",
      other: "Other",
    },
  },
} as const;

type Catalog<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends object
      ? Catalog<T[K]>
      : never;
};

export const institutionalFr: Catalog<typeof institutionalEn> = {
  empty: "Vide",
  notes: "Notes",
  collapse: "Replier",
  banner:
    "Chaque grille est optionnelle et indépendante. Utilisez celles qui vous aident à penser ce segment.",
  selectPlaceholder: "Choisir…",
  clearChoice: "Effacer le choix",
  removeEntry: "Supprimer {{label}}",
  openModule: "Ouvrir {{module}} ({{status}})",
  collapseModule: "Replier {{module}} ({{status}})",
  pdfHeading: "Analyse théorique",
  pdfIntro:
    "Notes optionnelles attachées aux segments. Les grilles sans contenu n'apparaissent pas dans ce document.",
  entries_one: "{{count}} entrée",
  entries_other: "{{count}} entrées",
  variation: {
    title: "Théorie de la variation",
    author: "Marton",
    question:
      "Que doivent discerner les élèves, et comment la variation les aide-t-elle à le discerner ?",
    intro:
      "Décrivez ce que les élèves doivent apprendre à discerner, et comment le segment fait varier la situation pour que cet aspect puisse devenir visible. Un segment peut contenir plusieurs patrons de variation et plusieurs dimensions.",
    learningObject: "Objet d'apprentissage",
    learningObjectHint: "Le concept ou le phénomène que les élèves doivent comprendre.",
    learningObjectPlaceholder: "p. ex. les fractions équivalentes",
    criticalAspect: "Aspect critique",
    criticalAspectHint: "L'aspect précis que les élèves doivent apprendre à discerner.",
    criticalAspectPlaceholder:
      "p. ex. la taille des parts, plutôt que le nombre de parts coloriées",
    patternsTitle: "Patrons de variation",
    patternsHint:
      "Le patron nomme le type de variation. Les dimensions ci-dessous disent ce qui change concrètement.",
    patternLabel: "Patron {{n}}",
    addPattern: "Ajouter un patron",
    emptyPatterns: "Aucun patron de variation pour l'instant.",
    dimensionsTitle: "Dimensions de variation",
    dimensionsHint:
      "Chaque dimension indique ce qui change, ce qui reste fixe, et en quoi cela aide.",
    dimensionLabel: "Dimension {{n}}",
    addDimension: "Ajouter une dimension",
    emptyDimensions: "Aucune dimension de variation pour l'instant.",
    whatVaries: "Qu'est-ce qui varie ?",
    whatVariesPlaceholder: "p. ex. le nombre de parts coloriées",
    invariant: "Qu'est-ce qui reste invariant ?",
    invariantPlaceholder: "p. ex. la taille du tout",
    relevance: "Pourquoi cette variation est-elle pertinente pour l'apprentissage ?",
    relevancePlaceholder:
      "p. ex. pour que les élèves séparent le nombre de morceaux de la part du tout",
    expectedDiscernment: "Discernement attendu",
    expectedDiscernmentHint: "Ce que les élèves devraient remarquer, distinguer ou comprendre.",
    expectedDiscernmentPlaceholder:
      "p. ex. deux fractions peuvent s'écrire différemment et nommer la même part",
    dimensions_one: "{{count}} dimension",
    dimensions_other: "{{count}} dimensions",
    patterns_one: "{{count}} patron",
    patterns_other: "{{count}} patrons",
  },
  semiotic: {
    title: "Registres sémiotiques",
    author: "Duval",
    question:
      "Avec quelles représentations les élèves travaillent-ils, et comment passent-ils de l'une à l'autre ?",
    intro:
      "Indiquez les représentations mobilisées dans ce segment, et chaque passage d'une représentation à une autre. Ajoutez une transformation par passage.",
    typeHint:
      "Le traitement modifie la représentation à l'intérieur du même registre, par exemple en réécrivant une équation. La conversion change de registre, par exemple en passant d'un graphique à une équation. « Pas de transformation » signifie que les élèves restent dans la représentation déjà présente.",
    addTransformation: "Ajouter une transformation",
    transformationLabel: "Transformation {{n}}",
    sourceRegister: "Registre de départ",
    targetRegister: "Registre d'arrivée",
    transformationType: "Type de transformation",
    description: "Description",
    descriptionPlaceholder: "p. ex. les élèves réécrivent un énoncé verbal sous forme d'équation",
    potentialDifficulties: "Difficultés possibles",
    potentialDifficultiesPlaceholder:
      "p. ex. lire le graphique comme un dessin de la situation plutôt que comme une relation",
    expectedOutcome: "Résultat attendu",
    expectedOutcomePlaceholder:
      "p. ex. expliquer pourquoi l'équation et le graphique décrivent la même relation",
    emptyList: "Aucune transformation de représentation pour l'instant.",
    treatmentMismatch:
      "Le traitement reste dans un même registre. Les registres de départ et d'arrivée diffèrent : la conversion décrit peut-être mieux ce passage.",
    conversionMismatch:
      "La conversion passe d'un registre à un autre. Les registres choisis sont identiques : le traitement décrit peut-être mieux ce passage.",
  },
  communicative: {
    title: "Approches communicatives",
    author: "Mortimer et Scott",
    question:
      "Quel discours circule dans la classe, et quelle est son intention pédagogique ?",
    intro:
      "Décrivez un moment de discours en classe et l'intention que vous lui donnez. Un segment peut contenir plusieurs épisodes, chacun avec son propre fonctionnement.",
    dimensionsHint:
      "Interactif ou non-interactif décrit qui participe à l'échange. Dialogique ou d'autorité décrit si plusieurs points de vue restent en jeu, ou si un savoir scientifique est en train d'être établi. Choisissez une option dans chaque groupe. Les deux choix sont indépendants : un épisode peut être interactif et d'autorité, ou non-interactif et dialogique.",
    addEpisode: "Ajouter un épisode",
    episodeLabel: "Épisode {{n}}",
    interactionPattern: "Mode d'interaction",
    communicativeApproach: "Approche communicative",
    primarySpeakers: "Locuteur(s) principal(aux)",
    teacherIntention: "Intention communicative de l'enseignant",
    movesTitle: "Mouvements discursifs",
    movesHint: "Ajoutez chaque mouvement prévu. Une courte note est possible.",
    addMove: "Ajouter un mouvement",
    moveLabel: "Mouvement {{n}}",
    moveNote: "Note",
    moveNotePlaceholder:
      "p. ex. demander à un élève de reformuler l'idée d'un camarade avant de répondre",
    emptyMoves: "Aucun mouvement discursif pour l'instant.",
    expectedStudentContribution: "Contribution attendue des élèves",
    expectedStudentContributionPlaceholder:
      "p. ex. les élèves donnent une raison, pas seulement un oui ou un non",
    emptyList: "Aucun épisode communicatif pour l'instant.",
  },
  misunderstandings: {
    title: "Malentendus et secondarisation",
    author: "",
    question:
      "Que pourraient mal comprendre les élèves du but intellectuel de l'activité, et comment les aider à s'orienter vers la pensée disciplinaire ?",
    intro:
      "Décrivez une façon dont les élèves pourraient manquer le but intellectuel de l'activité, et comment vous les aiderez à relier la tâche au savoir qu'elle vise. Utilisez ce module lorsque ce passage fait partie de votre plan pour le segment.",
    addEntry: "Ajouter un malentendu",
    entryLabel: "Malentendu {{n}}",
    description: "Malentendu possible",
    descriptionPlaceholder:
      "p. ex. les élèves traitent la tâche comme le fait de finir la fiche plutôt que d'expliquer la régularité",
    type: "Type de malentendu",
    expectedActivity: "Activité intellectuelle attendue",
    primaryToSecondary: "Passage du primaire au secondaire",
    primaryToSecondaryHint:
      "Comment les élèves passent de l'exécution de la tâche à une réflexion sur son sens disciplinaire.",
    primaryToSecondaryPlaceholder:
      "p. ex. après avoir comparé les cas, ils nomment la règle que ces cas ont été choisis pour montrer",
    scaffolding: "Stratégie d'étayage",
    scaffoldingPlaceholder:
      "p. ex. demander à quoi sert la comparaison, une fois les cas décrits",
    evidence: "Indice de secondarisation",
    evidenceHint:
      "Un signe observable que les élèves ont saisi le but intellectuel de l'activité.",
    evidencePlaceholder:
      "p. ex. un élève explique pourquoi ces cas ont été choisis, sans qu'on lui demande de finir une ligne de plus",
    emptyList: "Aucun malentendu anticipé pour l'instant.",
  },
  metacognition: {
    title: "Métacognition",
    author: "",
    question:
      "Comment les élèves vont-ils contrôler, évaluer et réguler leur propre apprentissage ?",
    intro:
      "Décrivez un moment où les élèves planifient, contrôlent, évaluent ou ajustent leur propre apprentissage. Indiquez ce qui montrera cette régulation, au-delà du récit des étapes suivies.",
    addEpisode: "Ajouter un épisode",
    episodeLabel: "Épisode {{n}}",
    phase: "Phase métacognitive",
    prompt: "Consigne ou activité métacognitive",
    promptPlaceholder:
      "p. ex. avant de valider, que vérifierez-vous par rapport à la question posée ?",
    reflectionFocus: "Objet de la réflexion",
    expectedAction: "Action attendue de l'élève",
    evidence: "Indice d'activité métacognitive",
    evidencePlaceholder:
      "p. ex. un élève change de stratégie et dit ce qui manquait à la première tentative",
    emptyList: "Aucun épisode métacognitif pour l'instant.",
  },
  options: {
    variationPattern: {
      contrast: "Contraste",
      generalisation: "Généralisation",
      separation: "Séparation",
      fusion: "Fusion / variation simultanée",
      other: "Autre",
    },
    register: {
      naturalLanguage: "Langue naturelle",
      symbolic: "Symbolique / algébrique",
      graphical: "Graphique",
      diagrammatic: "Diagrammatique / visuel",
      tabular: "Tabulaire / numérique",
      geometric: "Géométrique",
      physical: "Physique / concret",
      other: "Autre",
    },
    transformationType: {
      treatment: "Traitement",
      conversion: "Conversion",
      none: "Pas de transformation",
    },
    interaction: {
      interactive: "Interactif",
      nonInteractive: "Non-interactif",
    },
    approach: {
      dialogic: "Dialogique",
      authoritative: "D'autorité",
    },
    speaker: {
      teacher: "Enseignant",
      individualStudents: "Élèves individuellement",
      smallGroups: "Petits groupes",
      wholeClass: "Classe entière",
      teacherAndStudents: "Enseignant et élèves",
    },
    intention: {
      elicit: "Faire émerger les idées des élèves",
      explore: "Explorer différents points de vue",
      challenge: "Mettre en question les idées existantes",
      guide: "Guider vers une compréhension scientifique",
      consolidate: "Consolider / institutionnaliser le savoir",
      check: "Vérifier la compréhension",
      other: "Autre",
    },
    discourseMove: {
      questioning: "Questionner",
      rephrasing: "Reformuler",
      challenging: "Mettre au défi",
      evaluating: "Évaluer",
      explaining: "Expliquer",
      summarising: "Synthétiser",
      other: "Autre",
    },
    misunderstandingType: {
      task: "Malentendu centré sur la tâche",
      conceptual: "Malentendu conceptuel",
      procedural: "Malentendu procédural",
      instructions: "Mauvaise interprétation des consignes",
      everydayScientific: "Confusion entre sens quotidien et sens scientifique",
      other: "Autre",
    },
    intellectualActivity: {
      observe: "Observer",
      describe: "Décrire",
      compare: "Comparer",
      explain: "Expliquer",
      interpret: "Interpréter",
      conceptualise: "Conceptualiser",
      generalise: "Généraliser",
      argue: "Argumenter / justifier",
      other: "Autre",
    },
    phase: {
      planning: "Planification",
      monitoring: "Contrôle",
      evaluation: "Évaluation",
      regulation: "Régulation / ajustement",
    },
    reflectionFocus: {
      understanding: "Compréhension",
      reasoning: "Raisonnement",
      strategy: "Stratégie",
      errors: "Erreurs",
      progress: "Progression vers l'objectif d'apprentissage",
      other: "Autre",
    },
    studentAction: {
      anticipate: "Anticiper",
      explainReasoning: "Expliquer son raisonnement",
      checkUnderstanding: "Vérifier sa compréhension",
      identifyError: "Repérer une erreur",
      compareStrategies: "Comparer des stratégies",
      adjust: "Ajuster sa démarche",
      selfAssess: "S'autoévaluer",
      other: "Autre",
    },
  },
};
