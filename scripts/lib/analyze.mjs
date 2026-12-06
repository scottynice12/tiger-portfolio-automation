// Reads source code and README text and turns it into skills a recruiter can read.
// No AI and no network: pattern rules you can see and edit below.

export const LANG_BY_EXT = {
  '.cpp': 'C++', '.cc': 'C++', '.cxx': 'C++', '.hpp': 'C++', '.h': 'C++', '.ino': 'C++',
  '.c': 'C', '.java': 'Java', '.py': 'Python', '.js': 'JavaScript', '.mjs': 'JavaScript',
  '.ts': 'TypeScript', '.tsx': 'TypeScript', '.cs': 'C#', '.go': 'Go', '.rs': 'Rust',
  '.kt': 'Kotlin', '.swift': 'Swift', '.rb': 'Ruby', '.php': 'PHP', '.sql': 'SQL',
};

// SQL gets its own rules: it shows a different (and very hireable) kind of skill.
const SQL_RULES = [
  ['Schema Design', 'SQL & Data', /\bcreate\s+table\b/i],
  ['Constraints & Keys', 'SQL & Data', /\bprimary\s+key\b|\bforeign\s+key\b|\breferences\s+\w+|\bunique\b|\bcheck\s*\(/i],
  ['Joins', 'SQL & Data', /\bjoin\b/i],
  ['Aggregation (GROUP BY)', 'SQL & Data', /\bgroup\s+by\b/i],
  ['Filtering Groups (HAVING)', 'SQL & Data', /\bhaving\b/i],
  ['Window Functions', 'SQL & Data', /\bover\s*\(/i],
  ['CTEs (WITH)', 'SQL & Data', /(^|;|\s)with\s+(recursive\s+)?\w+\s+as\s*\(/i],
  ['Subqueries', 'SQL & Data', /\(\s*select\b/i],
  ['Conditional Logic (CASE)', 'SQL & Data', /\bcase\s+(when|\w)/i],
  ['Date & Time Analysis', 'SQL & Data', /\b(julianday|strftime|date_trunc|datediff|date\(|extract\s*\()/i],
  ['Indexes', 'SQL & Data', /\bcreate\s+(unique\s+)?index\b/i],
  ['Views', 'SQL & Data', /\bcreate\s+view\b/i],
  ['Data Cleaning', 'SQL & Data', /\bcoalesce\b|\bnullif\b|\btrim\s*\(|\bis\s+null\b/i],
  ['Set Operations', 'SQL & Data', /\bunion\b|\bintersect\b|\bexcept\b/i],
];

const C_LIKE = ['C++', 'C', 'Java', 'C#', 'JavaScript', 'TypeScript', 'Kotlin', 'Go', 'Rust', 'Swift', 'PHP'];

// skill, category, regex, optional language filter
const CODE_RULES = [
  // Object-oriented design
  ['Classes & Objects', 'OOP & Design', /\bclass\s+[A-Za-z_]\w*/],
  ['Inheritance', 'OOP & Design', /\bclass\s+\w+\s*:\s*(public|protected|private)\s+\w+|\bclass\s+\w+(<[^>]*>)?\s+extends\s+\w+|^\s*class\s+\w+\((?!object\))\w+/m],
  ['Polymorphism', 'OOP & Design', /\bvirtual\b|@Override|\boverride\b/],
  ['Abstraction & Interfaces', 'OOP & Design', /=\s*0\s*;|\binterface\s+\w+|\babstract\s+(class|\w+)|@abstractmethod|\(ABC\)/],
  ['Encapsulation', 'OOP & Design', /\bprivate\s*:|\bprivate\s+(final\s+)?\w|\bprotected\s*:|self\.__\w+|\bget[A-Z]\w*\s*\(\s*\)/],
  ['Constructors & Destructors', 'OOP & Design', /~\w+\s*\(|def\s+__init__|\bconstructor\s*\(|\bthis\s*\.\s*\w+\s*=\s*\w+\s*;/],
  ['Operator Overloading', 'OOP & Design', /\boperator\s*(\(\)|[^\w\s(]{1,3})\s*\(|def\s+__(add|sub|eq|lt|gt|str|repr|len)__/],
  ['Templates / Generics', 'OOP & Design', /\btemplate\s*<|<\s*[A-Z]\s*(extends[^>]*)?>|\bTypeVar\b|Generic\[/],
  ['Design Patterns', 'OOP & Design', /getInstance\s*\(|\b(class|interface)\s+\w*(Factory|Observer|Strategy|Builder|Adapter|Singleton|Visitor)\b/],
  ['Sealed Types & Records', 'OOP & Design', /\bsealed\s+(interface|class)|\brecord\s+[A-Z]\w*\s*\(/, ['Java', 'Kotlin', 'C#']],

  // Data structures and algorithms
  ['Dynamic Arrays', 'Data Structures & Algorithms', /\bvector\s*<|ArrayList\s*<|\bList<\w+>\s+\w+\s*=/],
  ['Hash Maps', 'Data Structures & Algorithms', /unordered_map|\bmap\s*<|HashMap|TreeMap|\bMap<|\bdict\s*\(|=\s*\{\s*\}|defaultdict|Counter\(/],
  ['Stacks & Queues', 'Data Structures & Algorithms', /\bstack\s*<|\bqueue\s*<|priority_queue|ArrayDeque|\bDeque<|\bStack<|\bQueue<|\bdeque\(|heapq/],
  ['Linked Structures', 'Data Structures & Algorithms', /->next|\.next\s*=|struct\s+Node|class\s+Node|TreeNode|ListNode/],
  ['Sorting & Searching', 'Data Structures & Algorithms', /\bsort\s*\(|Collections\.sort|sorted\(|binary_?[sS]earch|bubble_?[sS]ort|quick_?[sS]ort|merge_?[sS]ort|\.sort\(|\bmid\s*=\s*\(?\s*(lo|low|left|l|start)\b[^;\n]*(\/\s*2|>>\s*1)/],
  ['Two Pointers', 'Data Structures & Algorithms', /\b(lo|low|left|l|start|i)\s*<=?\s*(hi|high|right|r|end|j)\b[\s\S]{0,300}\b(lo|left|l|start|i)\s*(\+\+|\+=\s*1|=\s*mid\s*\+\s*1)/],
  ['String Manipulation', 'Data Structures & Algorithms', /\.(substring|substr|charAt|split|indexOf|startswith|endswith|find)\s*\(|\bin\s+word\b|StringBuilder/],
  ['2D Arrays / Grids', 'Data Structures & Algorithms', /\[\w*\]\s*\[\w*\]|vector\s*<\s*vector|\[\[/],

  // Language features
  ['Pointers & Memory', 'Language Features', /\bnew\s+\w+\s*[(\[;]|\bdelete\s+\w|\bdelete\[\]|\bmalloc\s*\(|\bfree\s*\(|\w+\s*\*\s*\w+\s*=/, ['C++', 'C']],
  ['Smart Pointers', 'Language Features', /unique_ptr|shared_ptr|make_unique|make_shared/],
  ['STL Algorithms', 'Language Features', /std::(sort|find|accumulate|transform|count_if|for_each|max_element|min_element)|#include\s*<algorithm>/],
  ['Lambdas', 'Language Features', /\[[&=]?\w*\]\s*\([^)]*\)\s*\{|\)\s*->\s*[{\w]|\blambda\b/],
  ['Streams API', 'Language Features', /\.stream\(\)|Collectors\./],
  ['Exception Handling', 'Language Features', /\btry\s*[:{]|\bcatch\s*\(|\bexcept\b|\bthrow\s+new\b|\bthrow\b\s*\w|\braise\s+\w/],
  ['File I/O', 'Language Features', /fstream|ifstream|ofstream|FileReader|FileWriter|BufferedReader|Files\.(read|write|lines)|\bopen\([^)]*['"][rwa]b?['"]|fopen\s*\(|with open\(/],
  ['Concurrency', 'Language Features', /std::thread|new Thread|ExecutorService|CompletableFuture|StructuredTaskScope|threading\.|asyncio|\basync\s+def\b|\bawait\b/],
  ['Enums', 'Language Features', /\benum\s+(class\s+)?\w+|\(Enum\)/],
  ['Structs', 'Language Features', /\bstruct\s+\w+\s*\{/],
  ['Input Validation', 'Engineering Practices', /cin\.fail|cin\.clear|hasNextInt|isdigit|NumberFormatException|ValueError|InputMismatchException/],
  ['Menu-Driven CLI', 'Engineering Practices', /switch\s*\([^)]*choice|case\s+['"]?\d['"]?\s*:|while\s*\(\s*(true|1)\s*\)|while True:/],
  ['Testing', 'Engineering Practices', /\bassert\b|@Test\b|import unittest|import pytest|\bTEST\s*\(|describe\s*\(\s*['"]/],
  ['Randomization / Simulation', 'Engineering Practices', /\brand\s*\(|<random>|\bnew Random\(|import random|Math\.random|mt19937/],
];

// Frameworks, tools and topics found in names, descriptions, READMEs and languages
const TEXT_RULES = [
  ['Flask', 'Frameworks & Tools', /\bflask\b/i],
  ['FastAPI', 'Frameworks & Tools', /\bfastapi\b/i],
  ['Django', 'Frameworks & Tools', /\bdjango\b/i],
  ['Next.js', 'Frameworks & Tools', /\bnext\.?js\b/i],
  ['React', 'Frameworks & Tools', /\breact\b/i],
  ['Node.js', 'Frameworks & Tools', /\bnode\.?js\b|\bexpress\b/i],
  ['SQL / Databases', 'Frameworks & Tools', /\bsql\b|postgres|supabase|sqlite|mysql|database/i],
  ['Supabase', 'Frameworks & Tools', /supabase/i],
  ['REST APIs', 'Frameworks & Tools', /\brest\b|\bapi\b|endpoint|json/i],
  ['LLM Integration', 'Frameworks & Tools', /\bgemini\b|openai|\bgpt\b|\bllm\b|claude|anthropic|\bai\b|ai-powered/i],
  ['Arduino', 'Frameworks & Tools', /arduino|\buno\b|lcd|firmware/i],
  ['SFML', 'Frameworks & Tools', /\bsfml\b/i],
  ['GitHub Actions', 'Engineering Practices', /github actions|\.github\/workflows|ci\/cd|\bci\b pipeline/i],
  ['Docker', 'Frameworks & Tools', /\bdocker/i],
  ['Pandas / NumPy', 'Frameworks & Tools', /\bpandas\b|\bnumpy\b/i],
  ['Web Scraping', 'Frameworks & Tools', /beautifulsoup|scrap(e|ing)|\brss\b|\bfeeds?\b/i],
  ['Statistics / Simulation', 'Data Structures & Algorithms', /poisson|statistic|probabilit|monte carlo|regression|standard deviation|rolling (data )?window/i],
  ['Game Loop', 'Engineering Practices', /\bgame\b|arcade|player|shooter/i],
  ['Concurrency', 'Language Features', /structured concurrency|multithread|concurren/i],
  ['Sealed Types & Records', 'OOP & Design', /sealed interface|record pattern|algebraic data type/i],
  ['Testing', 'Engineering Practices', /unit tests?|pytest|\bjest\b|vitest|junit|test suite|automated tests?|validation engine|testing pipeline/i],
  ['Hash Maps', 'Data Structures & Algorithms', /hashmap|hash map/i],
  ['File I/O', 'Language Features', /export(s)? .*report|csv|log files?|parses? .*logs?/i],
  ['HTML / CSS / JavaScript', 'Frameworks & Tools', /\bhtml\b.*\bcss\b|vanilla js|javascript/i],
];

// How each skill reads to someone hiring.
const PROOF = {
  'Inheritance': 'builds class hierarchies so shared behavior lives in one place',
  'Polymorphism': 'uses polymorphism so new types plug in without rewriting callers',
  'Abstraction & Interfaces': 'separates what a component does from how it does it',
  'Encapsulation': 'protects object state behind a clean public interface',
  'Templates / Generics': 'writes reusable, type-safe generic code',
  'Operator Overloading': 'makes custom types behave like built-in ones',
  'Design Patterns': 'applies standard design patterns',
  'Sealed Types & Records': 'models data with modern, type-safe language features',
  'Hash Maps': 'picks the right data structure for fast lookups',
  'Stacks & Queues': 'uses stacks and queues to model ordered work',
  'Linked Structures': 'implements pointer-based data structures by hand',
  'Sorting & Searching': 'implements and applies sorting and search algorithms',
  'Recursion': 'breaks problems down recursively',
  'Pointers & Memory': 'manages memory directly in C/C++',
  'Smart Pointers': 'uses modern C++ ownership (smart pointers) instead of raw leaks',
  'Exception Handling': 'handles failure cases instead of letting the program crash',
  'File I/O': 'reads and writes real data files',
  'Concurrency': 'works with concurrent or asynchronous code',
  'Input Validation': 'validates user input defensively',
  'Testing': 'backs code with tests or automated validation',
  'REST APIs': 'builds or consumes web APIs',
  'LLM Integration': 'integrates large language models into a working product',
  'SQL / Databases': 'works with relational databases',
  'GitHub Actions': 'automates builds and checks with CI',
  'Arduino': 'programs real hardware with C++ firmware',
  'Statistics / Simulation': 'applies math and statistics in code',
  'Next.js': 'ships a modern React/Next.js front end',
  'Flask': 'builds Python web services with Flask',
  'FastAPI': 'builds Python web services with FastAPI',
  'Game Loop': 'manages real-time state and a game loop',
  'Web Scraping': 'pulls and cleans data from outside sources',
  'Window Functions': 'answers analytical questions with SQL window functions',
  'CTEs (WITH)': 'structures complex queries into readable steps with CTEs',
  'Joins': 'combines related tables with joins',
  'Aggregation (GROUP BY)': 'summarizes data with aggregation',
  'Subqueries': 'nests queries to answer multi-step questions',
  'Schema Design': 'designs relational tables from scratch',
  'Date & Time Analysis': 'analyzes trends over time in SQL',
  'Conditional Logic (CASE)': 'buckets and labels data with CASE logic',
};

// Which proof points lead when a project has many: most impressive to a hiring manager first.
const PROOF_RANK = ['LLM Integration', 'Window Functions', 'CTEs (WITH)', 'Polymorphism', 'Inheritance', 'SQL / Databases', 'Abstraction & Interfaces', 'Concurrency',
  'GitHub Actions', 'Arduino', 'Templates / Generics', 'Sealed Types & Records', 'Linked Structures', 'Smart Pointers', 'FastAPI', 'Flask',
  'Next.js', 'REST APIs', 'Testing', 'Statistics / Simulation', 'Encapsulation', 'Operator Overloading', 'Design Patterns', 'Recursion',
  'Hash Maps', 'Stacks & Queues', 'Sorting & Searching', 'Pointers & Memory', 'Exception Handling', 'File I/O', 'Web Scraping',
  'Input Validation', 'Game Loop', 'Schema Design', 'Joins', 'Subqueries', 'Date & Time Analysis', 'Aggregation (GROUP BY)', 'Conditional Logic (CASE)'];
const rank = name => { const i = PROOF_RANK.indexOf(name); return i < 0 ? 99 : i; };

const CATEGORY_ORDER = ['OOP & Design', 'SQL & Data', 'Data Structures & Algorithms', 'Language Features', 'Frameworks & Tools', 'Engineering Practices'];

function detectRecursion(code, language) {
  const defs = [];
  const re = language === 'Python'
    ? /^\s*def\s+(\w+)\s*\(/gm
    : /\b(?!if\b|for\b|while\b|switch\b|catch\b|return\b)(\w+)\s*\([^;{)]*\)\s*(const\s*)?(throws\s+[\w, ]+)?\s*\{/g;
  let m;
  while ((m = re.exec(code))) defs.push({ name: m[1], start: m.index, bodyStart: m.index + m[0].length });
  for (let i = 0; i < defs.length; i++) {
    const { name, bodyStart } = defs[i];
    if (name === 'main') continue;
    const end = i + 1 < defs.length ? defs[i + 1].start : code.length;
    let body = code.slice(bodyStart, end);
    if (language === 'Python') {
      // Only the indented block belongs to the function; stop at the first line back at its level.
      const indent = (code.slice(code.lastIndexOf('\n', defs[i].start + 1) + 1).match(/^\s*/) || [''])[0].length;
      const lines = body.split('\n');
      const stop = lines.findIndex((l, k) => k > 0 && l.trim() && (l.match(/^\s*/)[0].length <= indent));
      body = (stop < 0 ? lines : lines.slice(0, stop)).join('\n');
    }
    if (new RegExp(`\\b${name}\\s*\\(`).test(body)) return true;
  }
  return false;
}

function stripComments(code, language) {
  if (language === 'Python') return code.replace(/#.*$/gm, '');
  if (language === 'SQL') return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--.*$/gm, '');
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

export function analyzeCode(code, language) {
  const clean = stripComments(code, language);
  const found = new Map();
  if (language === 'SQL') {
    found.set('SQL / Databases', 'Frameworks & Tools');
    for (const [skill, category, re] of SQL_RULES) if (re.test(clean)) found.set(skill, category);
    const tables = [...clean.matchAll(/\bcreate\s+table\s+(?:if\s+not\s+exists\s+)?["`]?(\w+)/gi)].map(m => m[1]);
    return { found, classNames: [...new Set(tables)], loc: clean.split('\n').filter(l => l.trim()).length, fnCount: 0, tables: true };
  }
  for (const [skill, category, re, langs] of CODE_RULES) {
    if (langs && !langs.includes(language)) continue;
    if (re.test(clean)) found.set(skill, category);
  }
  if (detectRecursion(clean, language)) found.set('Recursion', 'Data Structures & Algorithms');

  const classNames = [...clean.matchAll(/\b(?:class|struct|interface|record)\s+([A-Z]\w*)/g)].map(m => m[1]);
  const loc = clean.split('\n').filter(l => l.trim()).length;
  const fnCount = (clean.match(language === 'Python' ? /^\s*def\s+\w+/gm : /\b\w+\s*\([^;{)]*\)\s*(const\s*)?\{/g) || []).length;
  return { found, classNames: [...new Set(classNames)], loc, fnCount };
}

export function analyzeText(text) {
  const found = new Map();
  for (const [skill, category, re] of TEXT_RULES) if (re.test(text)) found.set(skill, category);
  return found;
}

// Pulls a human-written summary from the top of a file, if there is one.
export function leadingComment(code) {
  const block = code.match(/^\s*\/\*+([\s\S]*?)\*\//);
  const lines = code.match(/^(\s*\/\/.*\n)+/);
  const doc = code.match(/^\s*(?:#.*\n)*\s*("""|''')([\s\S]*?)\1/);
  const hashes = code.match(/^(\s*#(?!include|define|pragma|!).*\n)+/);
  const dashes = code.match(/^(\s*--.*\n)+/);
  let raw = block?.[1] ?? lines?.[0] ?? doc?.[2] ?? hashes?.[0] ?? dashes?.[0] ?? '';
  raw = raw.replace(/^\s*(\/\/|\*|#|--)\s?/gm, '').trim();
  const cleaned = raw.split('\n').map(s => s.trim())
    .filter(s => s && !/^[*=\-#\/\s]+$/.test(s) && !/^(online (c\+\+|java|python|compiler)|welcome to gdb|code, compile, run|write your code|@?author|date:|name:)/i.test(s))
    .join(' ');
  return cleaned.length > 15 ? cleaned.slice(0, 320) : '';
}

export function levelFor({ skills, loc, classCount }) {
  const oop = skills.filter(s => s.category === 'OOP & Design').length;
  const score = skills.length + oop + Math.min(loc / 120, 4) + Math.min(classCount, 4);
  if (score >= 14) return 'Advanced';
  if (score >= 8) return 'Intermediate';
  return 'Foundations';
}

export function toSkillList(...maps) {
  const merged = new Map();
  for (const m of maps) for (const [k, v] of m) if (!merged.has(k)) merged.set(k, v);
  return [...merged].map(([name, category]) => ({ name, category }))
    .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
}

// One plain-English sentence on what the project shows about the developer.
export function proofLine(skills) {
  const ranked = skills
    .filter(s => PROOF[s.name])
    .sort((a, b) => rank(a.name) - rank(b.name))
    .slice(0, 3)
    .map(s => PROOF[s.name]);
  if (!ranked.length) return '';
  const last = ranked.pop();
  return `Shows the developer ${ranked.length ? ranked.join(', ') + ' and ' : ''}${last}.`;
}

export function synthesizeSummary({ language, classNames, skills, loc }) {
  const oop = skills.filter(s => s.category === 'OOP & Design').map(s => s.name.toLowerCase());
  const cls = classNames.slice(0, 4);
  if (language === 'SQL') {
    const sql = skills.filter(s => s.category === 'SQL & Data').map(s => s.name.replace(/ \(.*\)/, '').toLowerCase());
    return `A ${loc}-line SQL analysis${classNames.length ? ` over the ${classNames.slice(0, 4).join(', ')} tables` : ''}${sql.length ? `, using ${sql.slice(0, 3).join(', ')}` : ''}.`;
  }
  const parts = [`A ${loc}-line ${language} program`];
  if (cls.length) parts.push(`built around ${cls.length === 1 ? 'the' : ''} ${cls.join(', ')} ${cls.length === 1 ? 'class' : 'classes'}`);
  let s = parts.join(' ');
  if (oop.length) s += `, using ${oop.slice(0, 3).join(', ')}`;
  return s + '.';
}
