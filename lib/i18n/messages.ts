/**
 * Translation catalogs for Séquencr.
 * Add a new locale by copying `en`, translating values, and registering it in
 * `SUPPORTED_LOCALES` + `resources` (see `./i18n.ts`).
 */
import { institutionalEn, institutionalFr } from "./institutional-messages";
export const en = {
  brand: {
    name: "Séquencr",
    tagline:
      "Plan lesson activities in a configurable table, then play them as a timed teleprompter.",
  },
  language: {
    label: "Language",
    switchTo: "Language",
  },
  header: {
    aiPending: "AI changes pending",
  },
  toolbar: {
    lessonTitle: "Lesson title",
    lessonTitlePlaceholder: "Lesson title",
    tableConfig: "Table configuration",
    play: "Teleprompter mode",
    aiAssistant: "AI assistant",
    exportXlsx: "Export xlsx",
    exportPdf: "Export PDF",
    exportTimeline: "Export timeline",
    importXlsx: "Import xlsx",
  },
  table: {
    hint: "The first column and the actions stay visible while scrolling. Drag the grip handle or use arrows to reorder. Start times chain from the previous end unless you set them manually.",
    pendingHint:
      "Teal marks AI additions/edits; red strikethrough marks removals. Keep or undo from the assistant panel.",
    dragToReorder: "Drag to reorder",
    viewAiComment: "View AI comment",
    moveUp: "Move up",
    moveDown: "Move down",
    insertBelow: "Insert row below",
    deleteRow: "Delete row",
    describeActivity: "Describe the activity…",
    activityTitlePlaceholder: "Activity title…",
    boardContentPlaceholder: "What is written on the board…",
    projectiveDialoguePlaceholder: "Elements of the projective dialogue…",
    usePreviousTime: "Use time from previous activity",
    startTime: "Start time",
    durationPlaceholder: "min",
    actions: "Actions",
    auto: "auto",
    durationUnit: "(min)",
  },
  columns: {
    activityTitle: { label: "Activity title", exportLabel: "Activity title" },
    activity: { label: "Activity description", exportLabel: "Activity description" },
    boardContent: { label: "Board content", exportLabel: "Board content" },
    projectiveDialogue: {
      label: "Elements of projective dialogue",
      exportLabel: "Elements of projective dialogue",
    },
    duration: { label: "Duration", exportLabel: "Duration", headerWithUnit: "Duration (min)" },
    anticipatedDifficulties: {
      label: "Anticipated difficulties",
      exportLabel: "Anticipated difficulties",
    },
    supportStrategies: {
      label: "Support strategies",
      exportLabel: "Support strategies",
    },
    activityType: { label: "Activity type", exportLabel: "Activity type" },
    startTime: { label: "Start time", exportLabel: "Start time" },
    endTime: { label: "End time", exportLabel: "End time" },
    variation: { label: "Variation", exportLabel: "Theory of variation" },
    semiotic: { label: "Registers", exportLabel: "Semiotic registers" },
    communicative: { label: "Discourse", exportLabel: "Communicative approaches" },
    misunderstandings: {
      label: "Misunderstandings",
      exportLabel: "Misunderstandings and secondarisation",
    },
    metacognition: { label: "Metacognition", exportLabel: "Metacognition" },
  },
  activityTypes: {
    teacherPresentation: "Teacher presentation",
    teacherQuestioning: "Teacher questioning",
    wholeClassDiscussion: "Whole-class discussion",
    individualWork: "Individual work",
    collaborativeGroupWork: "Collaborative group work",
    studentPresentation: "Student presentation",
  },
  configs: {
    minimalistic: {
      label: "Minimalistic",
      description: "Activity title, description, and duration.",
    },
    simple: {
      label: "Simple",
      description: "Core plan with difficulty anticipation.",
    },
    detailed: {
      label: "Detailed",
      description: "Full plan with activity types and timed schedule.",
    },
    institutional: {
      label: "Institutional",
      description:
        "Full lesson plan, plus five optional theoretical lenses on each segment. Open a lens to work in it, and leave it empty when you have nothing to record there.",
    },
  },
  institutional: institutionalEn,
  common: {
    cancel: "Cancel",
    close: "Close dialog",
    untitledLesson: "Untitled lesson",
    untitledActivity: "Untitled activity",
    row: "Row",
    activityN: "Activity {{n}}",
    emDash: "—",
  },
  toast: {
    imported: "Sequence imported.",
    switchedView: "Switched to {{view}} view.",
    importFailed: "Import failed.",
  },
  import: {
    noSheets: "The workbook has no sheets.",
    emptySheet: "The sheet is empty.",
    noColumns:
      "No matching columns found. Expected names such as: {{examples}}.",
    ignoredColumns: "Ignored unmatched columns: {{columns}}.",
    institutionalOrphans:
      "Skipped institutional rows whose segment number is not in the sequence: {{segments}}.",
  },
  configSwitch: {
    title: "Switch table configuration?",
    continueTo: "Continue to {{label}}",
    body: "Switching from {{from}} to {{to}} will hide columns that contain data. Values are kept in memory and will reappear if you switch back to a configuration that includes them — but they will no longer be visible or editable in the new layout.",
    dataHidden_one: "— data in {{count}} row will be hidden",
    dataHidden_other: "— data in {{count}} rows will be hidden",
  },
  playStart: {
    title: "Play sequence",
    start: "Start",
    intro:
      "Run the lesson as a teleprompter. The current activity stays emphasized; timing advances automatically from durations{{syncHint}}.",
    syncHint: " (and optional schedule sync)",
    timing: "Timing",
    syncOption: "Sync with scheduled start times",
    nowOption: "Start now (ignore wall-clock times)",
    syncHelp:
      "Sync uses the first activity's start time as the schedule anchor. If no start time is set, play begins immediately.",
    noTiming:
      "This configuration has no schedule columns. Playback will start now and advance by each activity's duration.",
  },
  play: {
    exit: "Exit play mode",
    wallClock: "Wall-clock start",
    startedNow: "Started now",
    officialTimeline: "Official timeline",
    yourTimeline: "Your timeline",
    syncToSchedule: "Sync to schedule",
    difficulties: "Difficulties",
    support: "Support",
    paused: "Paused",
    official: "Official",
    inProgress: "In progress",
    minLeft: "~{{count}} min left",
    ending: "ending",
    desynced: "Desynced",
    onSchedule: "On schedule",
    previous: "Previous",
    next: "Next",
    pause: "Pause",
    resume: "Resume",
    footerTotal: "Total {{duration}} · Clock {{clock}}",
    footerOfficial: "· Official #{{n}}",
    footerCustomPaused: "· Custom paused",
    footerCustom: "· Custom #{{n}}",
  },
  ai: {
    title: "AI assistant",
    subtitle: "Can read and edit your sequence",
    close: "Close assistant",
    expand: "Make chat larger",
    collapse: "Make chat smaller",
    empty:
      "Ask for a review, timing tweaks, or new activities. I can comment on specific rows and update the table with tools.",
    working: "Working…",
    dismiss: "Dismiss",
    legalBannerTitle: "Privacy notice for teachers",
    legalBannerBody:
      "Messages and your lesson sequence are sent to an external AI provider. Do not include students’ personal data (names, photos, grades, health or special-needs information, or anything that could identify a pupil). You remain responsible for following your school’s policies and applicable privacy law (including GDPR where it applies).",
    legalBannerDismiss: "Got it",
    keepAll: "Keep all",
    undoAll: "Undo all",
    placeholder: "Ask about this lesson…",
    send: "Send",
    hint: "Enter to send · Shift+Enter for newline",
    somethingWrong: "Something went wrong.",
    formSubmit: "Send answers",
    formOther: "Other:",
    formOtherPlaceholder: "Type your answer",
    formRequired: "Answer every question before sending.",
    formDismissed: "Left unanswered",
    formFallback: "I need a few details before I continue.",
    formOrType: "You can also reply in your own words below.",
  },
  comment: {
    title: "AI comment",
    delete: "Delete comment",
    askSolve: "Ask AI to solve",
  },
  pdf: {
    meta: "{{config}} · {{count}} activit{{suffix}} · {{duration}}",
    activitySuffix_one: "y",
    activitySuffix_other: "ies",
    continued: "{{config}} (continued)",
    page: "Page {{page}}",
    pageOf: "Page {{page}} of {{total}}",
    sheetName: "Sequence",
    exportFailed: "Could not export the PDF.",
  },
  timeline: {
    subtitle: "{{count}} activities · {{duration}}",
    legend: "Modality color code",
    activities: "Activities",
    unsetType: "Modality not set",
    noDuration: "Add durations before exporting the timeline.",
    renderFailed: "Could not render the timeline image.",
    exported: "Timeline image exported.",
  },
} as const;

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends Record<string, unknown>
      ? DeepStringify<T[K]>
      : T[K];
};

export type MessageCatalog = DeepStringify<typeof en>;

export const fr: MessageCatalog = {
  brand: {
    name: "Séquencr",
    tagline:
      "Planifiez les activités d'une leçon dans un tableau configurable, puis jouez-les comme un téléprompteur chronométré.",
  },
  language: {
    label: "Langue",
    switchTo: "Langue",
  },
  header: {
    aiPending: "Modifications IA en attente",
  },
  toolbar: {
    lessonTitle: "Titre de la leçon",
    lessonTitlePlaceholder: "Titre de la leçon",
    tableConfig: "Configuration du tableau",
    play: "Mode téléprompteur",
    aiAssistant: "Assistant IA",
    exportXlsx: "Exporter xlsx",
    exportPdf: "Exporter PDF",
    exportTimeline: "Exporter la timeline",
    importXlsx: "Importer xlsx",
  },
  table: {
    hint: "La première colonne et les actions restent visibles en défilant. Faites glisser la poignée ou utilisez les flèches pour réordonner. Les heures de début s'enchaînent depuis la fin précédente sauf saisie manuelle.",
    pendingHint:
      "Le teal marque les ajouts/modifications IA ; le rouge barré marque les suppressions. Conservez ou annulez depuis le panneau assistant.",
    dragToReorder: "Glisser pour réordonner",
    viewAiComment: "Voir le commentaire IA",
    moveUp: "Monter",
    moveDown: "Descendre",
    insertBelow: "Insérer une ligne en dessous",
    deleteRow: "Supprimer la ligne",
    describeActivity: "Décrire l'activité…",
    activityTitlePlaceholder: "Titre de l'activité…",
    boardContentPlaceholder: "Ce qui est écrit au tableau…",
    projectiveDialoguePlaceholder: "Éléments du dialogue projectif…",
    usePreviousTime: "Utiliser l'heure de l'activité précédente",
    startTime: "Heure de début",
    durationPlaceholder: "min",
    actions: "Actions",
    auto: "auto",
    durationUnit: "(min)",
  },
  columns: {
    activityTitle: { label: "Titre de l'activité", exportLabel: "Titre de l'activité" },
    activity: {
      label: "Description de l'activité",
      exportLabel: "Description de l'activité",
    },
    boardContent: { label: "Contenu au tableau", exportLabel: "Contenu au tableau" },
    projectiveDialogue: {
      label: "Éléments du dialogue projectif",
      exportLabel: "Éléments du dialogue projectif",
    },
    duration: { label: "Durée", exportLabel: "Durée", headerWithUnit: "Durée (min)" },
    anticipatedDifficulties: {
      label: "Difficultés anticipées",
      exportLabel: "Difficultés anticipées",
    },
    supportStrategies: {
      label: "Stratégies d'accompagnement",
      exportLabel: "Stratégies d'accompagnement",
    },
    activityType: { label: "Modalité", exportLabel: "Modalité" },
    startTime: { label: "Heure de début", exportLabel: "Heure de début" },
    endTime: { label: "Heure de fin", exportLabel: "Heure de fin" },
    variation: { label: "Variation", exportLabel: "Théorie de la variation" },
    semiotic: { label: "Registres", exportLabel: "Registres sémiotiques" },
    communicative: { label: "Discours", exportLabel: "Approches communicatives" },
    misunderstandings: {
      label: "Malentendus",
      exportLabel: "Malentendus et secondarisation",
    },
    metacognition: { label: "Métacognition", exportLabel: "Métacognition" },
  },
  activityTypes: {
    teacherPresentation: "Présentation de l'enseignant",
    teacherQuestioning: "Questionnement de l'enseignant",
    wholeClassDiscussion: "Discussion collective",
    individualWork: "Travail individuel",
    collaborativeGroupWork: "Travail collaboratif en groupe",
    studentPresentation: "Présentation d'élève",
  },
  configs: {
    minimalistic: {
      label: "Minimaliste",
      description: "Titre, description de l'activité et durée.",
    },
    simple: {
      label: "Simple",
      description: "Plan de base avec anticipation des difficultés.",
    },
    detailed: {
      label: "Détaillé",
      description: "Plan complet avec modalités et horaire.",
    },
    institutional: {
      label: "Institutionnel",
      description:
        "Plan complet, plus cinq grilles théoriques optionnelles pour chaque segment. Ouvrez une grille pour la renseigner, et laissez-la vide lorsque vous n'avez rien à y noter.",
    },
  },
  institutional: institutionalFr,
  common: {
    cancel: "Annuler",
    close: "Fermer la boîte de dialogue",
    untitledLesson: "Leçon sans titre",
    untitledActivity: "Activité sans titre",
    row: "Ligne",
    activityN: "Activité {{n}}",
    emDash: "—",
  },
  toast: {
    imported: "Séquence importée.",
    switchedView: "Passage à la vue {{view}}.",
    importFailed: "Échec de l'import.",
  },
  import: {
    noSheets: "Le classeur ne contient aucune feuille.",
    emptySheet: "La feuille est vide.",
    noColumns:
      "Aucune colonne reconnue. Noms attendus, par exemple : {{examples}}.",
    ignoredColumns: "Colonnes ignorées : {{columns}}.",
    institutionalOrphans:
      "Lignes institutionnelles ignorées : le numéro de segment n'existe pas dans la séquence ({{segments}}).",
  },
  configSwitch: {
    title: "Changer de configuration du tableau ?",
    continueTo: "Continuer vers {{label}}",
    body: "Passer de {{from}} à {{to}} masquera des colonnes qui contiennent des données. Les valeurs sont conservées en mémoire et réapparaîtront si vous revenez à une configuration qui les inclut — mais elles ne seront plus visibles ni modifiables dans la nouvelle disposition.",
    dataHidden_one: "— des données dans {{count}} ligne seront masquées",
    dataHidden_other: "— des données dans {{count}} lignes seront masquées",
  },
  playStart: {
    title: "Lire la séquence",
    start: "Démarrer",
    intro:
      "Lancez la leçon comme un téléprompteur. L'activité en cours reste mise en avant ; le temps avance automatiquement selon les durées{{syncHint}}.",
    syncHint: " (et synchronisation optionnelle à l'horaire)",
    timing: "Temporisation",
    syncOption: "Synchroniser avec les heures prévues",
    nowOption: "Démarrer maintenant (ignorer l'horloge)",
    syncHelp:
      "La synchronisation utilise l'heure de début de la première activité comme ancre. Si aucune heure n'est définie, la lecture commence immédiatement.",
    noTiming:
      "Cette configuration n'a pas de colonnes d'horaire. La lecture démarre maintenant et avance selon la durée de chaque activité.",
  },
  play: {
    exit: "Quitter le mode lecture",
    wallClock: "Départ à l'heure prévue",
    startedNow: "Démarré maintenant",
    officialTimeline: "Timeline officielle",
    yourTimeline: "Votre timeline",
    syncToSchedule: "Resynchroniser",
    difficulties: "Difficultés",
    support: "Accompagnement",
    paused: "En pause",
    official: "Officiel",
    inProgress: "En cours",
    minLeft: "~{{count}} min restantes",
    ending: "fin",
    desynced: "Désynchronisé",
    onSchedule: "À l'heure",
    previous: "Précédent",
    next: "Suivant",
    pause: "Pause",
    resume: "Reprendre",
    footerTotal: "Total {{duration}} · Horloge {{clock}}",
    footerOfficial: "· Officiel n°{{n}}",
    footerCustomPaused: "· Personnalisé en pause",
    footerCustom: "· Perso. n°{{n}}",
  },
  ai: {
    title: "Assistant IA",
    subtitle: "Peut lire et modifier votre séquence",
    close: "Fermer l'assistant",
    expand: "Agrandir le chat",
    collapse: "Réduire le chat",
    empty:
      "Demandez une relecture, des ajustements de timing ou de nouvelles activités. Je peux commenter des lignes et mettre à jour le tableau.",
    working: "Réflexion…",
    dismiss: "Fermer",
    legalBannerTitle: "Avis de confidentialité pour les enseignants",
    legalBannerBody:
      "Vos messages et la séquence de leçon sont envoyés à un fournisseur d’IA externe. N’incluez pas de données personnelles d’élèves (noms, photos, notes, informations de santé ou de besoins particuliers, ni tout élément permettant d’identifier un élève). Vous restez responsable du respect des règles de votre établissement et du droit applicable (notamment le RGPD).",
    legalBannerDismiss: "Compris",
    keepAll: "Tout conserver",
    undoAll: "Tout annuler",
    placeholder: "Posez une question sur cette leçon…",
    send: "Envoyer",
    hint: "Entrée pour envoyer · Maj+Entrée pour une nouvelle ligne",
    somethingWrong: "Une erreur s'est produite.",
    formSubmit: "Envoyer les réponses",
    formOther: "Autre :",
    formOtherPlaceholder: "Précisez",
    formRequired: "Répondez à chaque question avant d'envoyer.",
    formDismissed: "Sans réponse",
    formFallback: "J'ai besoin de quelques précisions avant de continuer.",
    formOrType: "Vous pouvez aussi répondre dans vos propres mots ci-dessous.",
  },
  comment: {
    title: "Commentaire IA",
    delete: "Supprimer le commentaire",
    askSolve: "Demander à l'IA de résoudre",
  },
  pdf: {
    meta: "{{config}} · {{count}} activité{{suffix}} · {{duration}}",
    activitySuffix_one: "",
    activitySuffix_other: "s",
    continued: "{{config}} (suite)",
    page: "Page {{page}}",
    pageOf: "Page {{page}} sur {{total}}",
    sheetName: "Séquence",
    exportFailed: "Impossible d'exporter le PDF.",
  },
  timeline: {
    subtitle: "{{count}} activités · {{duration}}",
    legend: "Code couleur des modalités",
    activities: "Activités",
    unsetType: "Modalité non définie",
    noDuration: "Ajoutez des durées avant d'exporter la timeline.",
    renderFailed: "Impossible de générer l'image de la timeline.",
    exported: "Image de timeline exportée.",
  },
};
