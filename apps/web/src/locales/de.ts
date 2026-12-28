/**
 * Every string the UI shows, in German — the source shape `en.ts` is typed against.
 *
 * Core returns machine codes; the wording lives here. That split is what lets the same
 * import report read in German or English without the parser knowing either language.
 *
 * Amounts are formatted by `formatAmount` before they are interpolated, never by i18next:
 * they read `-832,90 €` in both languages (plan 07, decision 1).
 */
import {
  type BankDialectId,
  type BudgetInputErrorCode,
  type ImportErrorCode,
  type ImportFileErrorCode,
  type RuleInputErrorCode,
} from '@household-budget/core';

/**
 * Raised by the API rather than by core: the upload check before the parser sees the file,
 * the check that the parsed rows belong to the chosen account, and an upload that raced
 * another one of an overlapping file. `DEMO_READ_ONLY` is the hosted demo's client
 * refusing every upload (plan 12).
 */
type UploadErrorCode =
  'UNSUPPORTED_CONTENT_TYPE' | 'ACCOUNT_IBAN_MISMATCH' | 'IMPORT_CONFLICT' | 'DEMO_READ_ONLY';

/** The structural codes csv-parse raises that have wording of their own; the set is open. */
type CsvErrorCode =
  'CSV_QUOTE_NOT_CLOSED' | 'CSV_INVALID_CLOSING_QUOTE' | 'CSV_RECORD_INCONSISTENT_FIELDS_LENGTH';

/** Coded refusals from the API that are not a form's field errors or an import's. */
type ApiRefusalCode =
  | 'TRANSACTION_PENDING'
  | 'RULE_EXISTS'
  | 'RULE_RESTORE_INVALID'
  | 'FORBIDDEN_ORIGIN'
  | 'CATEGORY_COLOR_INVALID'
  | 'RULE_ORDER_STALE'
  | 'IMPORT_NOT_LATEST'
  | 'IMPORT_RESTORE_BLOCKED'
  | 'IBAN_INVALID'
  | 'RULE_ORDER_INVALID';

export const de = {
  common: {
    appTitle: 'Haushaltsbuch',
    loading: 'Wird geladen',
    navLabel: 'Hauptnavigation',
    /** A pending row or amount — one word on every page, the ⏳ marker's name included. */
    pending: 'vorgemerkt',
    /** The uncategorized bucket, wherever it is named. */
    uncategorized: 'Ohne Kategorie',
    nav: {
      overview: 'Überblick',
      transactions: 'Umsätze',
      rules: 'Regeln',
      imports: 'Importe',
      budgets: 'Budgets',
      more: 'Mehr',
    },
    pages: {
      overview: 'Überblick',
      transactions: 'Umsätze',
      rules: 'Regeln',
      imports: 'Importe',
      budgets: 'Budgets',
    },
    /** The hosted demo's banner (plan 12); the real app never shows it. */
    demo: {
      label: 'Demo',
      text: 'Erfundene Beispieldaten. Änderungen bleiben in diesem Tab und sind nach dem Neuladen weg.',
      link: 'Lokal installieren',
    },
    accounts: {
      title: 'Konten',
      add: 'Konto anlegen',
      none: 'Noch kein Konto',
      noneHint:
        'Legen Sie Ihr Bankkonto an und importieren Sie dann seinen CSV-Export. Danach sehen Sie hier, was vom Budget übrig ist.',
    },
    month: {
      previous: 'Vorheriger Monat',
      next: 'Nächster Monat',
      choose: 'Monat wählen',
      all: 'Alle Monate',
    },
    theme: {
      toDark: 'Dunkles Design',
      toLight: 'Helles Design',
    },
    language: {
      label: 'Sprache',
      de: 'DE',
      en: 'EN',
    },
    account: {
      select: 'Konto',
      create: 'Konto anlegen',
      createHint:
        'Ein Import gehört immer zu einem Konto, das Sie vorher auswählen. Aus der Datei wird es nie erraten.',
      iban: 'IBAN',
      name: 'Bezeichnung',
      submit: 'Anlegen',
    },
    import: {
      title: 'CSV importieren',
      open: 'Importieren',
      dialogTitle: 'CSV importieren',
      account: 'Konto',
      chooseAccountFor: 'In welches Konto gehört „{{name}}“?',
      dropHere: 'Datei loslassen zum Importieren',
      close: 'Schließen',
      uploading: 'Import läuft…',
      dropHint: 'CSV-Export von Sparkasse oder Deutsche Bank hierher ziehen',
      chooseFile: 'CSV-Datei auswählen',
      pickFile: 'Datei auswählen',
      failed: 'Import fehlgeschlagen',
      alreadyUploaded: 'Diese Datei wurde bereits einmal hochgeladen.',
      notImported: 'Nicht importierte Zeilen',
      result: {
        imported: '{{count}} importiert',
        categorized: '{{count}} per Regel einsortiert',
        skipped: '{{count}} Duplikate übersprungen',
        restored: '{{count}} wiederhergestellt',
        failed: '{{count}} fehlerhaft',
      },
      /** The step after an import: what is left to sort, one click away. */
      sortNext: '{{count}} ohne Kategorie sortieren',
      notListed: '… und {{notListed}} weitere',
      /** The format the header was recognised as — shown so the user sees which parser ran. */
      dialect: {
        'sparkasse-camt': 'Sparkasse',
        'deutsche-bank': 'Deutsche Bank',
      } satisfies Record<BankDialectId, string>,
    },
  },
  transactions: {
    allAccounts: 'Alle Konten',
    filterAccount: 'Konto filtern',
    dayTotal: 'Ausgaben {{amount}}',
    categoryOf: 'Kategorie: {{name}}',
    income: 'Einnahme',
    month: 'Monat',
    allMonths: 'Alle Monate',
    /** The filter select's accessible name — deliberately not `columns.category`. */
    filterCategory: 'Kategorie filtern',
    allCategories: 'Alle Kategorien',
    /** The count chip's accessible name: what clicking it does, not what it says. */
    showUncategorized: 'Nur Umsätze ohne Kategorie zeigen',
    search: 'Suche',
    clearSearch: 'Suche löschen',
    resetFilters: 'Filter zurücksetzen',
    noTransactions: 'Noch keine Umsätze',
    noTransactionsHint:
      'Importieren Sie den CSV-Export Ihrer Bank. Bekannte Empfänger sortieren Ihre Regeln danach von selbst ein.',
    showAll: 'Alle Umsätze zeigen',
    noMatches: 'Keine Umsätze für diese Auswahl.',
    noMatchesFor: 'Keine Umsätze zu „{{term}}“ in dieser Auswahl.',
    uncategorizedCount: '{{uncategorized}} ohne Kategorie',
    allCategorized: 'Alle kategorisiert',
    /**
     * After a category is set by hand: the save said quietly, and the one step that saves
     * doing it again next month. `name` is the payee, the rule's keyword.
     */
    always: {
      saved: '{{name}} ist jetzt {{category}}.',
      offer: 'Immer so: Regel anlegen',
      created: 'Regel angelegt.',
    },
    columns: {
      date: 'Tag',
      counterparty: 'Empfänger',
      purpose: 'Verwendungszweck',
      category: 'Kategorie',
      amount: 'Betrag',
    },
  },
  rules: {
    newRule: 'Neue Regel',
    orderHint: 'Die erste passende Regel gewinnt. Zum Umordnen ziehen oder die Pfeile nutzen.',
    orderKeys: 'Alt + ↑ / ↓ geht auch.',
    /** Read out while a rule is dragged. */
    drag: {
      how: 'Leertaste hebt die Regel an, die Pfeiltasten verschieben sie, Leertaste legt sie ab, Escape bricht ab.',
      start: 'Regel „{{rule}}“ angehoben, Platz {{position}}.',
      over: 'Regel „{{rule}}“ über Platz {{position}}.',
      end: 'Regel „{{rule}}“ abgelegt, Platz {{position}}.',
      cancel: 'Abgebrochen. Regel „{{rule}}“ bleibt auf Platz {{position}}.',
    },
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    dragHandle: 'Ziehen, um zu verschieben',
    inactive: 'inaktiv',
    willBeRule: 'wird Regel {{position}}',
    previewHint: 'Suchbegriff eingeben, dann steht hier, wie viele Umsätze die Regel trifft.',
    colorLabel: 'Farbe',
    colorN: 'Farbe {{n}}',
    changeColor: 'Farbe ändern',
    rowCount_one: '{{count}} Umsatz',
    rowCount_other: '{{count}} Umsätze',
    ruleCount_one: '{{count}} Regel',
    ruleCount_other: '{{count}} Regeln',
    budgetCount_one: '{{count}} Budget',
    budgetCount_other: '{{count}} Budgets',
    categoriesTitle: 'Kategorien',
    categoryName: 'Name',
    addCategory: 'Kategorie anlegen',
    deleteCategory: 'Kategorie löschen',
    undo: 'Rückgängig',
    noCategories: 'Noch keine Kategorien.',
    needsCategory: 'Eine Regel ordnet einer Kategorie zu. Legen Sie zuerst eine Kategorie an.',
    rulesTitle: 'Regeln',
    orderTitle: 'Reihenfolge',
    applyRules: 'Regeln anwenden',
    applying: 'Regeln laufen…',
    /** After a rule is added: rules only run on import or on request, so say so and offer it. */
    applyOffer_one: 'Regel angelegt. Sie passt auf {{count}} Umsatz ohne Kategorie.',
    applyOffer_other: 'Regel angelegt. Sie passt auf {{count}} Umsätze ohne Kategorie.',
    /** After a rule is added that has nothing to sort now. */
    added: 'Regel angelegt, als Regel {{position}} in der Reihenfolge.',
    applyNow: 'Jetzt anwenden',
    addRule: 'Regel anlegen',
    editRule: 'Regel bearbeiten',
    saveRule: 'Speichern',
    cancel: 'Abbrechen',
    deleteRule: 'Regel löschen',
    noRules: 'Noch keine Regeln. Ohne Regel wählen Sie jede Kategorie von Hand.',
    priority: 'Priorität',
    field: 'Feld',
    operator: 'Operator',
    value: 'Suchbegriff',
    category: 'Kategorie',
    active: 'aktiv',
    clearCategory: 'Kategorie entfernen',
    lockedHint: 'von Hand gesetzt — Regeln ändern das nicht',
    pendingHint:
      'Vorgemerkt — der nächste Import ersetzt diese Zeile, eine Kategorie ließe sich nicht übernehmen.',
    fields: {
      counterpartyName: 'Empfänger',
      purpose: 'Zweck',
      counterpartyIban: 'IBAN',
    },
    operators: {
      contains: 'enthält',
      startsWith: 'beginnt mit',
      endsWith: 'endet mit',
      equals: 'ist',
    },
    categoryInUse: 'Nicht gelöscht, wird noch verwendet: {{rules}}, {{transactions}}, {{budgets}}.',
    categoryDeleted: '„{{name}}“ gelöscht',
    ruleDeleted: 'Regel „{{label}}“ gelöscht',
    applied: {
      evaluated: '{{count}} geprüft',
      unchanged: 'keine Änderung',
      assigned: '{{count}} zugeordnet',
      cleared: '{{count}} Kategorie entfernt',
      locked: '{{count}} von Hand gesetzt',
    },
  },
  imports: {
    empty: 'Noch nichts importiert',
    emptyHint: 'Hier steht dann jede Datei mit Datum und der Zahl der neuen Umsätze.',
    imported: '{{count}} neu',
    skipped: '{{count}} übersprungen',
    restored: '{{count}} wiederhergestellt',
    failed: '{{count}} fehlerhaft',
    listLabel: 'Bisherige Importe',
    /** Removes the upload's rows; the upload stays listed, marked `removedMark`. */
    remove: 'Entfernen',
    removeLabel: 'Import „{{file}}“ entfernen',
    removed: 'Import „{{file}}“ entfernt',
    removedMark: 'Entfernt',
    undo: 'Rückgängig',
  },
  categoryMenu: {
    search: 'Kategorie suchen',
    choose: 'Kategorie wählen',
    createNamed: 'Neue Kategorie „{{name}}“',
  },
  rulePreview: {
    ruleIf: 'Wenn',
    ruleThen: 'dann',
    preview: '{{matches}} passen, {{uncategorized}} davon ohne Kategorie',
    previewLocked: '{{count}} von Hand gesetzt, unverändert',
    /** Every match goes to an earlier rule: this one would only stand in the list. */
    neverWins: 'Greift nicht: für alle passenden Umsätze gilt schon eine frühere Regel.',
    previewClaimed: 'für {{count}} gilt schon eine frühere Regel',
  },
  overview: {
    pendingNotCounted: '{{amount}} vorgemerkt, nicht mitgezählt',
    /** The pace, for the running month: two shares side by side say who is ahead. */
    pace: '{{percent}} % des Budgets nach {{elapsed}} % des Monats',
    share: '{{percent}} % des Budgets',
    /** The month's tag, by what its price says. */
    leftIn: 'Übrig im {{month}}',
    overIn: 'Über dem Budget im {{month}}',
    spentIn: 'Ausgegeben im {{month}}',
    /** Which categories are over, below the price. */
    noneOver: 'Kein Budget überschritten',
    /** Over in total, though no single budget is: what has no budget made it so. */
    unbudgeted: '{{amount}} ohne Budget ausgegeben',
    namedOver: '{{names}} über dem Budget',
    countOver: '{{count}} Kategorien über dem Budget',
    of: 'von',
    byCategory: 'Budgets nach Kategorie',
    edit: 'Budgets bearbeiten',
    editShort: 'Bearbeiten',
    /** The same button in a month that has none yet. */
    setBudgets: 'Budgets setzen',
    done: 'Fertig',
    noBudget: 'kein Budget',
    /** How to read the bars. */
    today: 'Heute',
    keyPending: 'Schraffiert: vorgemerkt',
    income: 'Einnahmen',
    incomeAndSurplus: 'Einnahmen und Saldo',
    surplus: 'Saldo ohne Vorgemerktes',
    trend: 'Letzte sechs Monate',
    average: 'im Schnitt {{amount}}',
    topSpends: 'Größte Ausgaben',
    toSort_one: '{{count}} Umsatz ohne Kategorie',
    toSort_other: '{{count}} Umsätze ohne Kategorie',
    toSortElsewhere: '{{count}} ohne Kategorie in anderen Monaten',
    allSorted: 'Alles kategorisiert',
    showUncategorized: 'Anzeigen',
    barLabel: '{{name}}: {{spent}} von {{limit}}, {{remaining}}',
  },
  budgets: {
    columns: {
      category: 'Kategorie',
      booked: 'Gebucht',
      pending: 'Vorgemerkt',
      budget: 'Budget',
      remaining: 'Rest',
    },
    /** The empty field's placeholder: what typing into it does. */
    setBudget: 'Budget setzen',
    clearBudget: 'Budget entfernen',
    over: 'über',
    left: 'übrig',
    /** The month total when nothing in the month is budgeted. */
    noBudgets: 'Kein Budget gesetzt',
    /** What the uncategorized row's button does, for its title. */
    showUncategorized: 'Umsätze ohne Kategorie in diesem Monat zeigen',
    /** The chart's caption, and its accessible name. */
    chartTitle: 'Ausgaben nach Kategorie',
    /** The `…` in a Budget or Rest cell while the month's limits are still on their way. */
    loadingLimits: 'Budgets werden geladen',
    monthTotal: {
      of: 'von',
      spent: 'ausgegeben',
    },
  },
  errors: {
    lineLabel: 'Zeile',
    row: {
      AMOUNT_UNPARSEABLE: 'Betrag nicht lesbar',
      DATE_UNPARSEABLE: 'Datum nicht lesbar',
      STATUS_UNKNOWN: 'Unbekannter Umsatzstatus',
      REQUIRED_FIELD_MISSING: 'Pflichtfeld fehlt',
      FIELD_COUNT_MISMATCH: 'Zeile hat die falsche Spaltenzahl',
    } satisfies Record<ImportErrorCode, string>,
    file: {
      UNSUPPORTED_CONTENT_TYPE:
        'Dateityp nicht unterstützt — bitte den CSV-Export der Bank hochladen',
      ACCOUNT_IBAN_MISMATCH:
        'Die Datei gehört zu einem anderen Konto — bitte das passende Konto wählen oder anlegen. IBAN in der Datei',
      IMPORT_CONFLICT:
        'Gleichzeitig lief ein anderer Import für dieses Konto — bitte die Datei noch einmal hochladen',
      HEADER_NOT_FOUND:
        'Keine Kopfzeile erkannt — unterstützt sind der CSV-CAMT-Export der Sparkasse und der Umsatz-Export der Deutschen Bank',
      REQUIRED_COLUMN_MISSING: 'Pflichtspalte fehlt',
      CSV_QUOTE_NOT_CLOSED: 'Ein Anführungszeichen in der Datei wird nie geschlossen',
      CSV_INVALID_CLOSING_QUOTE: 'Ungültiges schließendes Anführungszeichen',
      CSV_RECORD_INCONSISTENT_FIELDS_LENGTH: 'Eine Zeile hat die falsche Spaltenzahl',
      DEMO_READ_ONLY:
        'Die Demo liest keine Dateien — die Beispielumsätze sind schon importiert. Lokal installiert importiert die App Ihren eigenen Export',
      // A core code added without wording here fails typecheck rather than falling through
      // to `unknownFile` in front of the user.
    } satisfies Record<ImportFileErrorCode | UploadErrorCode | CsvErrorCode, string>,
    unknownFile: 'Datei nicht lesbar ({{code}})',
    api: {
      TRANSACTION_PENDING:
        'Ein vorgemerkter Umsatz kann keine Kategorie bekommen — der nächste Import ersetzt ihn.',
      RULE_EXISTS: 'Diese Regel gibt es bereits.',
      RULE_RESTORE_INVALID: 'Diese Regel lässt sich nicht wiederherstellen.',
      FORBIDDEN_ORIGIN: 'Anfrage abgelehnt: sie kam nicht von dieser Seite.',
      CATEGORY_COLOR_INVALID: 'Diese Farbe gibt es nicht.',
      RULE_ORDER_STALE: 'Die Regeln haben sich inzwischen geändert — die Liste ist neu geladen.',
      IMPORT_NOT_LATEST:
        'Nur der neueste Import eines Kontos lässt sich entfernen — bitte die neueren zuerst entfernen.',
      IMPORT_RESTORE_BLOCKED:
        'Dieser Import lässt sich nicht mehr zurückholen — danach wurde ein weiterer entfernt.',
      RULE_ORDER_INVALID: 'Diese Reihenfolge ist ungültig.',
      IBAN_INVALID: 'Diese IBAN ist ungültig — bitte noch einmal mit dem Kontoauszug vergleichen.',
    } satisfies Record<ApiRefusalCode, string>,
    /** A coded refusal this UI has no sentence for — the code is still worth quoting. */
    unknownApi: 'Anfrage abgelehnt ({{code}})',
    /** No code at all: the network, or a server error. The detail is the browser's or the server's. */
    requestFailed:
      'Das hat nicht geklappt. Läuft die App noch? Dann die Seite neu laden. ({{detail}})',
    /** A page threw while rendering; the shell around it still stands. */
    crash: {
      message: 'Diese Seite konnte nicht angezeigt werden. Ihre Daten sind unverändert.',
      retry: 'Erneut versuchen',
    },
    rule: {
      FIELD_UNKNOWN: 'Unbekanntes Feld',
      OPERATOR_UNKNOWN: 'Unbekannter Operator',
      OPERATOR_NOT_ALLOWED_FOR_FIELD: 'Dieser Operator passt nicht zu diesem Feld',
      VALUE_EMPTY: 'Suchbegriff fehlt',
      VALUE_TOO_LONG: 'Suchbegriff ist zu lang',
      PRIORITY_NOT_AN_INTEGER: 'Priorität muss eine ganze Zahl sein',
      CATEGORY_REQUIRED: 'Kategorie fehlt',
    } satisfies Record<RuleInputErrorCode, string>,
    budget: {
      MONTH_INVALID: 'Ungültiger Monat',
      CATEGORY_REQUIRED: 'Kategorie fehlt',
      AMOUNT_NOT_AN_INTEGER: 'Betrag in Euro, z. B. 700 oder 700,50',
      AMOUNT_NEGATIVE: 'Ein Budget kann nicht negativ sein',
      AMOUNT_TOO_LARGE: 'Budget ist zu groß',
    } satisfies Record<BudgetInputErrorCode, string>,
  },
};
