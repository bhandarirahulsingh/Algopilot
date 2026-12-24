import { Question, QuestionTestCase, UserRoadmap, CodeSubmission, User } from "../models/index.js"

// GET /api/questions/:id — fetch single question with unlock validation
export const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const question = await Question.findByPk(id, {
      include: [{ model: QuestionTestCase, as: "testCases" }],
    })

    if (!question) {
      return res.status(404).json({ message: "Question not found" })
    }

    // If user is authenticated and navigating strictly inside Roadmap view, check lock
    const isStrictRoadmap = req.query.from === 'roadmap' || req.query.roadmap === 'true'
    if (userId && isStrictRoadmap) {
      const roadmapEntry = await UserRoadmap.findOne({
        where: { user_id: userId, question_id: id },
      })

      if (roadmapEntry && roadmapEntry.status === "locked") {
        return res.status(403).json({
          locked: true,
          message: "Complete the previous question to unlock this question in your roadmap.",
          topic: roadmapEntry.topic_slug,
          order: roadmapEntry.sort_order,
        })
      }
    }

    // Format response (hide test cases marked is_hidden)
    const formatted = {
      _id: question.id,
      id: question.id,
      title: question.title,
      difficulty: question.difficulty,
      description: question.description,
      constraints: question.constraints,
      hints: question.hints,
      solution_explanation: question.solution_explanation,
      topic: question.topic,
      sort_order: question.sort_order,
      snippets: {
        javascript: question.snippet_js,
        python: question.snippet_python,
        java: question.snippet_java,
        cpp: question.snippet_cpp,
      },
      testCases: question.testCases
        .filter((tc) => !tc.is_hidden)
        .map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expected_output,
          isHidden: false,
        })),
    }

    return res.status(200).json(formatted)
  } catch (error) {
    console.error("getQuestionById error:", error)
    return res.status(500).json({ message: "Failed to fetch question", error: error.message })
  }
}

// GET /api/questions — by company or topic
export const getQuestionsByCompany = async (req, res) => {
  try {
    const { company, topic } = req.query
    const where = {}
    if (company) where.company = company.toLowerCase()
    if (topic) where.topic = topic

    const questions = await Question.findAll({
      where,
      include: [{ model: QuestionTestCase, as: "testCases" }],
      order: [["sort_order", "ASC"], ["id", "ASC"]],
    })

    const shaped = questions.map((q) => ({
      _id: q.id,
      id: q.id,
      title: q.title,
      difficulty: q.difficulty,
      description: q.description,
      constraints: q.constraints,
      hints: q.hints,
      topic: q.topic,
      snippets: {
        javascript: q.snippet_js,
        python: q.snippet_python,
        java: q.snippet_java,
        cpp: q.snippet_cpp,
      },
      testCases: q.testCases
        .filter((tc) => !tc.is_hidden)
        .map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expected_output,
          isHidden: false,
        })),
    }))

    return res.status(200).json({ questions: shaped })
  } catch (error) {
    console.error("Error fetching questions:", error)
    return res.status(500).json({ message: "Failed to fetch questions", error: error.message })
  }
}

function parseLeetCodeInput(inputStr) {
  if (!inputStr) return []
  try {
    const parsed = JSON.parse(inputStr)
    if (Array.isArray(parsed)) {
      const isArgumentList = parsed.length > 1 && Array.isArray(parsed[0]) && !Array.isArray(parsed[1])
      if (isArgumentList) {
        return parsed
      }
      return [parsed]
    }
    return [parsed]
  } catch (e) {}

  const args = []
  let current = ""
  let depth = 0
  let inString = false
  let quoteChar = ""

  for (let i = 0; i < inputStr.length; i++) {
    const ch = inputStr[i]
    if (inString) {
      current += ch
      if (ch === quoteChar && inputStr[i - 1] !== "\\") {
        inString = false
      }
    } else {
      if (ch === '"' || ch === "'") {
        inString = true
        quoteChar = ch
        current += ch
      } else if (ch === "[" || ch === "{" || ch === "(") {
        depth++
        current += ch
      } else if (ch === "]" || ch === "}" || ch === ")") {
        depth--
        current += ch
      } else if (ch === "," && depth === 0) {
        args.push(current.trim())
        current = ""
      } else {
        current += ch
      }
    }
  }
  if (current.trim()) args.push(current.trim())

  return args.map((part) => {
    let valPart = part
    const eqIdx = part.indexOf("=")
    if (eqIdx !== -1) {
      valPart = part.substring(eqIdx + 1).trim()
    }
    try {
      return JSON.parse(valPart)
    } catch (e) {
      if (valPart === "true") return true
      if (valPart === "false") return false
      if (valPart === "null") return null
      if (!isNaN(valPart)) return Number(valPart)
      return valPart
    }
  })
}

function sanitizeCompilerError(rawError, language, prefixLines = 0) {
  if (!rawError) return { isError: false, title: "", message: "", line: null }

  const isCompile = /error:|SyntaxError|syntax error|compilation error|javac|g\+\+/i.test(rawError)
  const title = isCompile ? "Compile Error" : "Runtime Error"

  const lines = rawError.split("\n")
  let detectedLine = null
  const cleanedLines = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Skip summary lines like "1 error" or "3 errors"
    if (/^\s*\d+\s+errors?\s*$/i.test(line.trim())) continue
    // Skip internal reflection or runtime wrapper stacktraces
    if (line.includes("findSolutionMethod") || line.includes("java.lang.reflect") || line.includes("jdk.internal")) continue

    // Match Java/C++ compiler error with file path
    const javaCppMatch = line.match(/(?:[a-zA-Z]:)?[^:]*(?:Main|main)\.(?:java|cpp):(\d+)(?::\d+)?:?\s*(.*)/i)
    if (javaCppMatch) {
      const origLine = parseInt(javaCppMatch[1], 10)
      const userLine = Math.max(1, origLine - prefixLines)
      if (detectedLine === null) detectedLine = userLine
      const rest = javaCppMatch[2]
      cleanedLines.push(`Line ${userLine}: ${rest}`)
      continue
    }

    // Match Python: File "...", line 4
    const pyMatch = line.match(/File\s+"[^"]*main\.py",\s*line\s*(\d+)(.*)/i)
    if (pyMatch) {
      const origLine = parseInt(pyMatch[1], 10)
      const userLine = Math.max(1, origLine - prefixLines)
      if (detectedLine === null) detectedLine = userLine
      cleanedLines.push(`Line ${userLine}${pyMatch[2]}`)
      continue
    }

    // Strip temp directories or system paths from other lines
    const sanitized = line.replace(/[a-zA-Z]:\\[^\s:]+\\(?:Main\.java|main\.cpp|main\.py|main\.js)/g, "Line")
    cleanedLines.push(sanitized)
  }

  const message = cleanedLines.join("\n").trim()
  return {
    isError: true,
    title,
    message,
    line: detectedLine,
  }
}

// Internal Runner Helper
async function executeCodeLocally(language, code, testCases) {
  const { exec } = await import("child_process")
  const { writeFile, mkdir, rm } = await import("fs/promises")
  const { join } = await import("path")
  const { tmpdir } = await import("os")

  const id = `run_${Date.now()}_${Math.random().toString(36).slice(2)}`
  const dir = join(tmpdir(), id)
  let prefixLines = 0

  const normalizedTestCases = (testCases || []).map((tc) => {
    const parsedInputs = parseLeetCodeInput(tc.input)
    let parsedExpected = tc.expectedOutput
    try {
      parsedExpected = JSON.parse(tc.expectedOutput)
    } catch (e) {}
    return {
      ...tc,
      parsedInputs,
      expectedStr: typeof parsedExpected === "object" ? JSON.stringify(parsedExpected) : String(parsedExpected ?? ""),
    }
  })

  try {
    await mkdir(dir, { recursive: true })
    let cmd
    let filePath

    if (language === "javascript") {
      filePath = join(dir, "main.js")
      let wrapperCode = code
      if (normalizedTestCases.length > 0) {
        wrapperCode = `
function ListNode(val, next) {
    this.val = (val === undefined ? 0 : val);
    this.next = (next === undefined ? null : next);
}
ListNode.fromArray = function(arr) {
    if (!arr || !arr.length) return null;
    const dummy = new ListNode(0);
    let curr = dummy;
    for (const v of arr) {
        curr.next = new ListNode(v);
        curr = curr.next;
    }
    return dummy.next;
};
ListNode.fromCircularArray = function(arr) {
    if (!arr || !arr.length) return null;
    const head = ListNode.fromArray(arr);
    let curr = head;
    while (curr.next) curr = curr.next;
    curr.next = head;
    return head;
};
ListNode.toList = function(node) {
    if (!node) return [];
    const res = [];
    const visited = new Set();
    let curr = node;
    while (curr && !visited.has(curr) && res.length < 1000) {
        visited.add(curr);
        res.push(curr.val);
        curr = curr.next;
    }
    return res;
};

function TreeNode(val, left, right) {
    this.val = (val === undefined ? 0 : val);
    this.left = (left === undefined ? null : left);
    this.right = (right === undefined ? null : right);
}

${code}

function _findTargetFunction() {
    if (typeof solve === "function") return solve;
    if (typeof Solution === "function") {
        try {
            const s = new Solution();
            const proto = Object.getPrototypeOf(s);
            const methods = Object.getOwnPropertyNames(proto).filter(m => m !== "constructor" && typeof s[m] === "function");
            if (methods.length > 0) return s[methods[0]].bind(s);
        } catch(e) {}
    }
    const raw = ${JSON.stringify(code)};
    const fnMatches = [
      ...raw.matchAll(/function\\s+([a-zA-Z0-9_$]+)\\s*\\(/g),
      ...raw.matchAll(/(?:const|let|var)\\s+([a-zA-Z0-9_$]+)\\s*=/g)
    ];
    for (const m of fnMatches) {
      try {
        const fn = eval(m[1]);
        if (typeof fn === "function") return fn;
      } catch(e) {}
    }
    return null;
}

function _formatResult(val) {
    if (val === null || val === undefined) return String(val);
    if (val instanceof ListNode) return JSON.stringify(ListNode.toList(val));
    if (Array.isArray(val) && val.length > 0 && val[0] instanceof ListNode) {
        return JSON.stringify(val.map(ListNode.toList));
    }
    return JSON.stringify(val);
}

const testCases = ${JSON.stringify(normalizedTestCases)};
const targetFn = _findTargetFunction();

const results = testCases.map((tc, idx) => {
  try {
     if (!targetFn) throw new Error("No solution function or Solution class method found");
     const inputs = tc.parsedInputs || [];
     const actual = (Array.isArray(inputs)) ? targetFn(...inputs) : targetFn(inputs);
     const actualStr = _formatResult(actual).replace(/\\s+/g, "");
     const expectedStr = (tc.expectedStr || "").replace(/\\s+/g, "");
     return {
       index: idx,
       passed: actualStr === expectedStr,
       actual: actualStr,
       expected: expectedStr,
       isHidden: tc.isHidden,
       input: tc.input
     };
  } catch(e) {
     return { index: idx, passed: false, error: e.message, isHidden: tc.isHidden, input: tc.input };
  }
});
console.log(JSON.stringify({ isTestResult: true, results }));
        `
      }
      await writeFile(filePath, wrapperCode)
      cmd = `node "${filePath}"`
    } else if (language === "python") {
      filePath = join(dir, "main.py")
      let wrapperCode = code
      if (normalizedTestCases.length > 0) {
        wrapperCode = `
import json

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    @staticmethod
    def from_list(arr, circular=False):
        if not arr:
            return None
        dummy = ListNode(0)
        curr = dummy
        for v in arr:
            curr.next = ListNode(v)
            curr = curr.next
        if circular:
            curr.next = dummy.next
        return dummy.next
    @staticmethod
    def to_list(node):
        if not node:
            return []
        res = []
        visited = set()
        curr = node
        while curr and curr not in visited and len(res) < 1000:
            visited.add(curr)
            res.append(curr.val)
            curr = curr.next
        return res

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

${code}

def _find_target():
    if 'solve' in globals() and callable(globals()['solve']):
        return globals()['solve']
    if 'Solution' in globals():
        try:
            sol = globals()['Solution']()
            methods = [m for m in dir(sol) if not m.startswith('_') and callable(getattr(sol, m))]
            if methods:
                return getattr(sol, methods[0])
        except Exception:
            pass
    for k, v in list(globals().items()):
        if callable(v) and not k.startswith('_') and k not in ('json', 'ListNode', 'TreeNode', 'Node', '_find_target', '_format_result'):
            return v
    return None

def _format_result(val):
    if val is None:
        return "null"
    if isinstance(val, ListNode):
        return json.dumps(ListNode.to_list(val)).replace(" ", "")
    if isinstance(val, (list, tuple)) and val and isinstance(val[0], ListNode):
        return json.dumps([ListNode.to_list(x) for x in val]).replace(" ", "")
    return json.dumps(val).replace(" ", "")

target_fn = _find_target()
testCases = json.loads('${JSON.stringify(normalizedTestCases).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}')
results = []
for idx, tc in enumerate(testCases):
    try:
        if not target_fn:
            raise Exception("No solution function or Solution class method found")
        inputs = tc.get('parsedInputs', [])
        actual = target_fn(*inputs) if isinstance(inputs, list) else target_fn(inputs)
        actualStr = _format_result(actual)
        expectedStr = str(tc.get('expectedStr', tc.get('expectedOutput', ''))).replace(" ", "")
        results.append({
            "index": idx,
            "passed": actualStr == expectedStr,
            "actual": actualStr,
            "expected": expectedStr,
            "isHidden": tc.get('isHidden', False),
            "input": tc.get('input', '')
        })
    except Exception as e:
        results.append({ "index": idx, "passed": False, "error": str(e), "isHidden": tc.get('isHidden', False), "input": tc.get('input', '') })

print(json.dumps({ "isTestResult": True, "results": results }))
        `
      }
      await writeFile(filePath, wrapperCode)
      cmd = `python "${filePath}"`
    } else if (language === "java") {
      filePath = join(dir, "Main.java")
      const javaPrefix = "import java.util.*;\nimport java.lang.reflect.*;"
      prefixLines = 2

      const javaDataStructures = `
class ListNode {
    public int val;
    public ListNode next;
    public ListNode() {}
    public ListNode(int val) { this.val = val; }
    public ListNode(int val, ListNode next) { this.val = val; this.next = next; }

    public static ListNode fromArray(int[] arr) {
        if (arr == null || arr.length == 0) return null;
        ListNode dummy = new ListNode(0);
        ListNode curr = dummy;
        for (int v : arr) {
            curr.next = new ListNode(v);
            curr = curr.next;
        }
        return dummy.next;
    }

    public static ListNode fromCircularArray(int[] arr) {
        if (arr == null || arr.length == 0) return null;
        ListNode head = fromArray(arr);
        ListNode curr = head;
        while (curr.next != null) curr = curr.next;
        curr.next = head;
        return head;
    }

    public static String toListString(ListNode node) {
        if (node == null) return "[]";
        StringBuilder sb = new StringBuilder("[");
        Set<ListNode> visited = new HashSet<>();
        ListNode curr = node;
        int count = 0;
        while (curr != null && !visited.contains(curr) && count < 1000) {
            visited.add(curr);
            if (count > 0) sb.append(",");
            sb.append(curr.val);
            curr = curr.next;
            count++;
        }
        sb.append("]");
        return sb.toString();
    }
}

class TreeNode {
    public int val;
    public TreeNode left;
    public TreeNode right;
    public TreeNode() {}
    public TreeNode(int val) { this.val = val; }
    public TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }

    public static TreeNode fromArray(Integer[] arr) {
        if (arr == null || arr.length == 0 || arr[0] == null) return null;
        TreeNode root = new TreeNode(arr[0]);
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < arr.length) {
            TreeNode curr = q.poll();
            if (i < arr.length && arr[i] != null) {
                curr.left = new TreeNode(arr[i]);
                q.add(curr.left);
            }
            i++;
            if (i < arr.length && arr[i] != null) {
                curr.right = new TreeNode(arr[i]);
                q.add(curr.right);
            }
            i++;
        }
        return root;
    }

    public static String toTreeString(TreeNode root) {
        if (root == null) return "[]";
        List<String> list = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node != null) {
                list.add(String.valueOf(node.val));
                q.add(node.left);
                q.add(node.right);
            } else {
                list.add("null");
            }
        }
        while (!list.isEmpty() && list.get(list.size() - 1).equals("null")) {
            list.remove(list.size() - 1);
        }
        return "[" + String.join(",", list) + "]";
    }
}

class Node {
    public int val;
    public Node next;
    public Node random;
    public Node left;
    public Node right;
    public List<Node> neighbors;
    public Node() { neighbors = new ArrayList<>(); }
    public Node(int _val) { val = _val; neighbors = new ArrayList<>(); }
}
`

      let wrapperCode = code
      if (normalizedTestCases.length > 0) {
        wrapperCode = `${javaPrefix}\n${code}\n${javaDataStructures}\n\npublic class Main {\n` +
`    public static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n").replace("\\r", "\\\\r");
    }

    public static String toJsonString(Object val) {
        if (val == null) return "null";
        if (val instanceof ListNode) {
            return ListNode.toListString((ListNode) val);
        }
        if (val instanceof ListNode[]) {
            ListNode[] arr = (ListNode[]) val;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(ListNode.toListString(arr[i]));
            }
            sb.append("]");
            return sb.toString();
        }
        if (val instanceof TreeNode) {
            return TreeNode.toTreeString((TreeNode) val);
        }
        if (val instanceof int[]) {
            return Arrays.toString((int[]) val).replace(" ", "");
        }
        if (val instanceof Object[]) {
            Object[] arr = (Object[]) val;
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < arr.length; i++) {
                if (i > 0) sb.append(",");
                sb.append(toJsonString(arr[i]));
            }
            sb.append("]");
            return sb.toString();
        }
        if (val instanceof List) {
            return val.toString().replace(" ", "");
        }
        if (val instanceof String) {
            return "\\"" + val + "\\"";
        }
        return String.valueOf(val);
    }

    public static Object convertArg(Object arg, Class<?> targetType) {
        if (arg == null) return null;
        if (targetType.isInstance(arg)) return arg;
        if (targetType == ListNode.class) {
            if (arg instanceof int[]) {
                return ListNode.fromCircularArray((int[]) arg);
            }
        }
        if (targetType == TreeNode.class) {
            if (arg instanceof Integer[]) {
                return TreeNode.fromArray((Integer[]) arg);
            }
            if (arg instanceof int[]) {
                Integer[] boxed = Arrays.stream((int[]) arg).boxed().toArray(Integer[]::new);
                return TreeNode.fromArray(boxed);
            }
        }
        return arg;
    }

    public static Method findSolutionMethod(Class<?> clazz) {
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.getName().equals("solve")) {
                m.setAccessible(true);
                return m;
            }
        }
        for (Method m : clazz.getDeclaredMethods()) {
            int mods = m.getModifiers();
            if (Modifier.isPublic(mods) && !Modifier.isStatic(mods) && !m.isSynthetic()) {
                m.setAccessible(true);
                return m;
            }
        }
        for (Method m : clazz.getDeclaredMethods()) {
            if (!m.isSynthetic()) {
                m.setAccessible(true);
                return m;
            }
        }
        return null;
    }

    public static void main(String[] args) {
        List<String> resultsList = new ArrayList<>();
        Solution sol = null;
        Method targetMethod = null;
        try {
            sol = new Solution();
            targetMethod = findSolutionMethod(Solution.class);
        } catch (Throwable e) {}
`
        wrapperCode += normalizedTestCases
          .map((tc, idx) => {
            const inputs = tc.parsedInputs || []

            let javaArgs = inputs
              .map((val) => {
                if (typeof val === "number") return `${val}`
                if (typeof val === "string") return `"${val.replace(/"/g, '\\"')}"`
                if (typeof val === "boolean") return `${val}`
                if (Array.isArray(val)) {
                  if (val.length === 0) return `new int[]{}`
                  const type = typeof val[0] === "string" ? "String" : "int"
                  const inner = val.map((v) => (typeof v === "string" ? `"${v.replace(/"/g, '\\"')}"` : v)).join(",")
                  return `new ${type}[]{${inner}}`
                }
                return `"${String(val).replace(/"/g, '\\"')}"`
              })
              .join(", ")

            let expectedStr = (tc.expectedStr || "").replace(/"/g, '\\"')

            return `
        try {
            if (targetMethod == null) throw new NoSuchMethodException("No solution method found in Solution class");
            Object[] rawArgs = new Object[]{ ${javaArgs} };
            Class<?>[] pTypes = targetMethod.getParameterTypes();
            Object[] callArgs;
            if (pTypes.length == 1 && rawArgs.length > 1) {
                int[] packed = new int[rawArgs.length];
                for (int k = 0; k < rawArgs.length; k++) packed[k] = ((Number) rawArgs[k]).intValue();
                callArgs = new Object[]{ convertArg(packed, pTypes[0]) };
            } else {
                callArgs = new Object[rawArgs.length];
                for (int k = 0; k < rawArgs.length; k++) {
                    callArgs[k] = (k < pTypes.length) ? convertArg(rawArgs[k], pTypes[k]) : rawArgs[k];
                }
            }
            Object actual = targetMethod.invoke(sol, callArgs);
            String actualStr = toJsonString(actual);
            String expectedStr = "${expectedStr}";
            boolean passed = actualStr.replace(" ", "").equals(expectedStr.replace(" ", ""));
            resultsList.add("{\\"index\\":${idx}, \\"passed\\":" + passed + ", \\"actual\\":\\"" + escapeJson(actualStr) + "\\", \\"expected\\":\\"" + escapeJson(expectedStr) + "\\", \\"input\\":\\"${String(tc.input).replace(/\\/g, '\\\\\\\\').replace(/"/g, '\\"')}\\", \\"isHidden\\":${tc.isHidden ? "true" : "false"}}");
        } catch(Throwable e) {
            Throwable cause = e.getCause() != null ? e.getCause() : e;
            String msg = cause.getMessage() != null ? cause.getMessage() : cause.getClass().getSimpleName();
            resultsList.add("{\\"index\\":${idx}, \\"passed\\":false, \\"error\\":\\"" + escapeJson(msg) + "\\", \\"actual\\":\\"Runtime Exception: " + escapeJson(msg) + "\\", \\"expected\\":\\"${expectedStr}\\", \\"input\\":\\"${String(tc.input).replace(/\\/g, '\\\\\\\\').replace(/"/g, '\\"')}\\", \\"isHidden\\":${tc.isHidden ? "true" : "false"}}");
        }
            `
          })
          .join("")

        wrapperCode += `
        System.out.print("{\\"isTestResult\\":true, \\"results\\":[" + String.join(",", resultsList) + "]}");
    }
}
`
      } else {
        if (!code.includes("public static void main")) {
          wrapperCode = `${javaPrefix}\n${code}\n${javaDataStructures}\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("No test cases to run.");\n    }\n}\n`
        }
      }
      await writeFile(filePath, wrapperCode)
      cmd = `javac -d "${dir}" "${filePath}" && java -cp "${dir}" Main`
    } else if (language === "cpp") {
      try {
        const { execSync } = await import("child_process")
        execSync("g++ --version", { stdio: "ignore" })
      } catch (e) {
        return {
          error: true,
          errorType: "Environment Notice",
          output: "C++ compiler (g++) is not installed on this host system. Please select JavaScript, Python3, or Java (all fully installed and active) in the language dropdown.",
          errorLine: 1,
        }
      }
      filePath = join(dir, "main.cpp")
      const cppHeaders = `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <climits>
#include <cmath>
using namespace std;

`
      prefixLines = cppHeaders.split('\n').length - 1
      let wrapperCode
      if (testCases.length > 0) {
        wrapperCode =
          cppHeaders +
          `${code}

template <typename T> string to_json_string(const vector<T>& vec);

string to_json_string(int val) { return to_string(val); }
string to_json_string(long val) { return to_string(val); }
string to_json_string(long long val) { return to_string(val); }
string to_json_string(double val) { return to_string(val); }
string to_json_string(float val) { return to_string(val); }
string to_json_string(bool val) { return val ? "true" : "false"; }
string to_json_string(const string& val) { return "\\"" + val + "\\""; }
string to_json_string(const char* val) { return "\\"" + string(val) + "\\""; }

template <typename T>
string to_json_string(const vector<T>& vec) {
    string res = "[";
    for(size_t i=0; i<vec.size(); ++i) {
        res += to_json_string(vec[i]);
        if(i < vec.size()-1) res += ",";
    }
    res += "]";
    return res;
}

int main() {
    vector<string> resultsList;
`
        const getCppTypeAndVal = (val) => {
          if (typeof val === "number") return { type: Number.isInteger(val) ? "int" : "double", str: val }
          if (typeof val === "string") return { type: "string", str: `"${val}"` }
          if (typeof val === "boolean") return { type: "bool", str: val ? "true" : "false" }
          if (Array.isArray(val)) {
            if (val.length === 0) return { type: "vector<int>", str: "{}" }
            const inner = getCppTypeAndVal(val[0])
            const innerStrs = val.map((v) => getCppTypeAndVal(v).str)
            return { type: `vector<${inner.type}>`, str: `{${innerStrs.join(",")}}` }
          }
          return { type: "auto", str: JSON.stringify(val) }
        }

        wrapperCode += normalizedTestCases
          .map((tc, idx) => {
            let inputs = tc.parsedInputs || []
            let varDecls = inputs.map((val, i) => {
              const { type, str } = getCppTypeAndVal(val)
              return `${type} arg${i} = ${str};`
            })
            let argNames = inputs.map((_, i) => `arg${i}`).join(", ")
            let expectedStr = (tc.expectedStr || "")
              .replace(/\\/g, "\\\\")
              .replace(/"/g, '\\"')
            return `
    {
        ${varDecls.join("\n        ")}
        try {
            auto actual = solve(${argNames});
            string actualStr = to_json_string(actual);
            string expectedStr = "${expectedStr}";
            bool passed = (actualStr == expectedStr);
            resultsList.push_back("{\\"index\\":${idx},\\"passed\\":" + string(passed?"true":"false") + ",\\"actual\\":\\"" + actualStr + "\\",\\"expected\\":\\"" + expectedStr + "\\",\\"isHidden\\":${tc.isHidden ? "true" : "false"}}");
        } catch(const exception& e) {
            resultsList.push_back("{\\"index\\":${idx},\\"passed\\":false,\\"error\\":\\"" + string(e.what()) + "\\",\\"isHidden\\":${tc.isHidden ? "true" : "false"}}");
        } catch(...) {
            resultsList.push_back("{\\"index\\":${idx},\\"passed\\":false,\\"error\\":\\"Unknown exception\\",\\"isHidden\\":${tc.isHidden ? "true" : "false"}}");
        }
    }
            `
          })
          .join("")

        wrapperCode += `
    cout << "{\\"isTestResult\\":true, \\"results\\":[";
    for(size_t i=0; i<resultsList.size(); ++i) {
        if(i > 0) cout << ",";
        cout << resultsList[i];
    }
    cout << "]}" << endl;
    return 0;
}
`
      } else {
        wrapperCode = cppHeaders + `${code}\n\nint main() {\n    cout << "No test cases to run." << endl;\n    return 0;\n}\n`
      }

      await writeFile(filePath, wrapperCode)
      const exePath = join(dir, "main.exe")
      cmd = `g++ -std=c++17 "${filePath}" -o "${exePath}" && "${exePath}"`
    } else {
      return { error: true, output: `Unsupported language: ${language}` }
    }

    const rawOutput = await new Promise((resolve) => {
      exec(cmd, { timeout: 8000, cwd: dir }, (err, stdout, stderr) => {
        if (err && (err.killed || err.signal === "SIGTERM")) {
          // Process was killed due to timeout (Time Limit Exceeded)
          return resolve(
            JSON.stringify({
              isTestResult: true,
              results: normalizedTestCases.map((tc, idx) => ({
                index: idx,
                passed: false,
                error: "Time Limit Exceeded (8000ms)",
                actual: "Time Limit Exceeded",
                expected: tc.expectedStr || "",
                input: tc.input || "",
                isHidden: tc.isHidden || false,
              })),
            })
          )
        }
        resolve(stdout || stderr || (err ? err.message : "No output."))
      })
    })

    let isTestResult = false
    let validJsonOutput = null
    try {
      if (rawOutput && (rawOutput.includes('"isTestResult":true') || rawOutput.includes('"isTestResult": true') || rawOutput.includes('"isTestResult":True'))) {
        const startIdx = rawOutput.indexOf('{"isTestResult":')
        const endIdx = rawOutput.lastIndexOf('}')
        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
          const jsonSub = rawOutput.substring(startIdx, endIdx + 1)
          const parsed = JSON.parse(jsonSub)
          if (parsed && (parsed.isTestResult === true || parsed.isTestResult === "true") && Array.isArray(parsed.results)) {
            isTestResult = true
            validJsonOutput = JSON.stringify(parsed)
          }
        }
      }
    } catch (e) {
      isTestResult = false
    }

    if (!isTestResult) {
      const sanitized = sanitizeCompilerError(rawOutput, language, prefixLines)
      return {
        error: true,
        errorType: sanitized.title || "Execution Error",
        output: sanitized.message || rawOutput,
        errorLine: sanitized.line,
      }
    }

    return { error: false, output: validJsonOutput }
  } catch (err) {
    return { error: true, output: `Execution error: ${err.message}` }
  } finally {
    try {
      await rm(dir, { recursive: true, force: true })
    } catch {}
  }
}

// POST /api/questions/run — Test code against visible sample cases
export const runCode = async (req, res) => {
  const { language, code, questionId } = req.body

  if (!language || !code) {
    return res.status(400).json({ output: "Language and code are required", error: true })
  }

  try {
    let testCases = []
    if (questionId) {
      const tcs = await QuestionTestCase.findAll({
        where: { question_id: questionId, is_hidden: false },
        order: [["id", "ASC"]],
      })
      testCases = tcs.map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expected_output,
        isHidden: false,
      }))
    } else if (req.body.testCases && Array.isArray(req.body.testCases)) {
      testCases = req.body.testCases
    }

    const result = await executeCodeLocally(language, code, testCases)
    return res.status(200).json(result)
  } catch (err) {
    console.error("runCode error:", err.message)
    return res.status(500).json({ output: `Server error: ${err.message}`, error: true })
  }
}

// POST /api/questions/submit — Official submission against ALL test cases with sequential unlocking
export const submitCode = async (req, res) => {
  const startTime = Date.now()
  const { language, code, questionId } = req.body
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({ message: "You must be logged in to submit code" })
  }

  if (!language || !code || !questionId) {
    return res.status(400).json({ message: "Language, code, and questionId are required" })
  }

  try {
    // 1. Verify question exists
    const question = await Question.findByPk(questionId)
    if (!question) {
      return res.status(404).json({ message: "Question not found" })
    }

    // 2. Strict backend verification: is this question unlocked or completed in user roadmap?
    const roadmapEntry = await UserRoadmap.findOne({
      where: { user_id: userId, question_id: questionId },
    })

    const isStrictRoadmap = req.body.fromRoadmap === true
    if (isStrictRoadmap && roadmapEntry && roadmapEntry.status === "locked") {
      return res.status(403).json({
        locked: true,
        message: "Complete the previous question to unlock this question in your roadmap.",
      })
    }

    // 3. Fetch ALL test cases (visible AND hidden)
    const allCases = await QuestionTestCase.findAll({
      where: { question_id: questionId },
      order: [["id", "ASC"]],
    })

    if (allCases.length === 0) {
      return res.status(400).json({ message: "No test cases configured for this question." })
    }

    const formattedTestCases = allCases.map((tc) => ({
      input: tc.input,
      expectedOutput: tc.expected_output,
      isHidden: tc.is_hidden,
    }))

    // 4. Execute user code
    const executionResult = await executeCodeLocally(language, code, formattedTestCases)
    const runtimeMs = Date.now() - startTime

    if (executionResult.error) {
      // Record compilation / runtime error submission
      await CodeSubmission.create({
        user_id: userId,
        question_id: questionId,
        language,
        code,
        status: "Runtime Error",
        passed_count: 0,
        total_count: allCases.length,
        runtime_ms: runtimeMs,
        ai_detected: false,
        ai_confidence: 0,
      })

      return res.status(200).json({
        status: "Runtime Error",
        passed: false,
        output: executionResult.output,
        passedCount: 0,
        totalCount: allCases.length,
        runtimeMs,
      })
    }

    // 5. Parse test results
    let parsedResults = null
    try {
      const lastLine = executionResult.output.trim().split("\n").pop()
      const parsed = JSON.parse(lastLine)
      if (parsed.isTestResult) {
        parsedResults = parsed.results
      }
    } catch {}

    if (!parsedResults) {
      await CodeSubmission.create({
        user_id: userId,
        question_id: questionId,
        language,
        code,
        status: "Wrong Answer",
        passed_count: 0,
        total_count: allCases.length,
        runtime_ms: runtimeMs,
        ai_detected: false,
        ai_confidence: 0,
      })

      return res.status(200).json({
        status: "Wrong Answer",
        passed: false,
        output: executionResult.output,
        passedCount: 0,
        totalCount: allCases.length,
        runtimeMs,
      })
    }

    const passedCount = parsedResults.filter((r) => r.passed).length
    const totalCount = parsedResults.length
    const isAllPassed = passedCount === totalCount

    const submissionStatus = isAllPassed ? "Accepted" : "Wrong Answer"

    // 6. Save submission history permanently to MySQL
    await CodeSubmission.create({
      user_id: userId,
      question_id: questionId,
      language,
      code,
      status: submissionStatus,
      passed_count: passedCount,
      total_count: totalCount,
      runtime_ms: runtimeMs,
      ai_detected: false,
      ai_confidence: 0,
    })

    // 7. If Accepted, unlock sequential question & check topic completion
    let nextUnlockedQuestion = null
    let topicCompleted = false

    if (isAllPassed) {
      // Update streak and activity
      const user = await User.findByPk(userId)
      if (user) {
        const today = new Date().toISOString().split("T")[0]
        if (user.last_active_date !== today) {
          user.streak = (user.streak || 0) + 1
          user.last_active_date = today
          await user.save()
        }
      }

      if (roadmapEntry) {
        roadmapEntry.status = "completed"
        roadmapEntry.solved_at = new Date()
        await roadmapEntry.save()

        // Find next question in roadmap sequence
        const nextEntry = await UserRoadmap.findOne({
          where: {
            user_id: userId,
            sort_order: roadmapEntry.sort_order + 1,
          },
          include: [{ model: Question, as: "questionData" }],
        })

        if (nextEntry && nextEntry.status === "locked") {
          nextEntry.status = "unlocked"
          await nextEntry.save()
          nextUnlockedQuestion = {
            id: nextEntry.question_id,
            title: nextEntry.questionData?.title,
            difficulty: nextEntry.questionData?.difficulty,
            topic: nextEntry.topic_slug,
          }
        }

        // Check if all questions in this topic are now completed
        const uncompletedInTopic = await UserRoadmap.count({
          where: {
            user_id: userId,
            topic_slug: roadmapEntry.topic_slug,
            status: "locked",
          },
        })
        if (uncompletedInTopic === 0) {
          topicCompleted = true
        }
      }
    }

    // Mask hidden test case actual outputs for student integrity
    const sanitizedResults = parsedResults.map((r) => ({
      index: r.index,
      passed: r.passed,
      isHidden: r.isHidden,
      actual: r.isHidden ? "[Hidden Test Output]" : r.actual,
      expected: r.isHidden ? "[Hidden Expected Output]" : r.expected,
      input: r.isHidden ? "[Hidden Input]" : r.input,
      error: r.isHidden ? (r.passed ? null : "Hidden case failed") : r.error,
    }))

    return res.status(200).json({
      status: submissionStatus,
      passed: isAllPassed,
      passedCount,
      totalCount,
      runtimeMs,
      results: sanitizedResults,
      nextUnlockedQuestion,
      message: isAllPassed
        ? "🎉 Accepted! All test cases passed. Next question is now unlocked!"
        : `❌ Failed: ${passedCount} / ${totalCount} test cases passed.`,
    })
  } catch (err) {
    console.error("submitCode error:", err)
    return res.status(500).json({ message: `Submission failed: ${err.message}`, error: true })
  }
}

// GET /api/questions/:id/submissions — get user's submission history for a question
export const getSubmissionsForQuestion = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const submissions = await CodeSubmission.findAll({
      where: { user_id: userId, question_id: id },
      order: [["created_at", "DESC"]],
      limit: 20,
    })

    return res.status(200).json({ submissions })
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch submissions", error: error.message })
  }
}
