import dotenv from "dotenv"
dotenv.config()
import bcrypt from "bcryptjs"
import {
  sequelize,
  syncDb,
  DsaTopic,
  Question,
  QuestionTestCase,
  User,
  InterviewQuestionBank,
} from "../models/index.js"

export const ALL_21_TOPICS = [
  { name: "Programming Basics", slug: "programming-basics", icon: "💻", sort_order: 1, description: "Variables, conditions, loops, functions, and control flow." },
  { name: "Time and Space Complexity", slug: "time-and-space-complexity", icon: "⏱️", sort_order: 2, description: "Big-O notation, asymptotic analysis, worst-case and average-case analysis." },
  { name: "Arrays", slug: "arrays", icon: "🔢", sort_order: 3, description: "Contiguous memory, two pointers, prefix sums, sliding window, and Kadane's algorithm." },
  { name: "Strings", slug: "strings", icon: "🔤", sort_order: 4, description: "String manipulation, palindromes, anagrams, substring searches, and pattern matching." },
  { name: "Searching", slug: "searching", icon: "🔎", sort_order: 5, description: "Linear search, binary search variations, search in rotated sorted arrays, and peaks." },
  { name: "Sorting", slug: "sorting", icon: "🔃", sort_order: 6, description: "Bubble, selection, insertion, merge sort, quicksort, and custom comparators." },
  { name: "Recursion", slug: "recursion", icon: "🔄", sort_order: 7, description: "Base cases, recursive call stacks, divide-and-conquer, and recursive math." },
  { name: "Backtracking", slug: "backtracking", icon: "🔙", sort_order: 8, description: "Permutations, combinations, subsets, N-Queens, and maze solving." },
  { name: "Linked Lists", slug: "linked-lists", icon: "🔗", sort_order: 9, description: "Singly, doubly, cycle detection (Floyd's algorithm), and reversing lists." },
  { name: "Stacks", slug: "stacks", icon: "📚", sort_order: 10, description: "LIFO structure, parenthesis validation, monotonic stacks, and postfix evaluation." },
  { name: "Queues", slug: "queues", icon: "🚶‍♂️", sort_order: 11, description: "FIFO structure, circular queues, deques, and sliding window maximum." },
  { name: "Hashing", slug: "hashing", icon: "🗂️", sort_order: 12, description: "Hash tables, hash sets, frequency counting, and collision resolution." },
  { name: "Binary Search", slug: "binary-search", icon: "🎯", sort_order: 13, description: "Lower/upper bounds, binary search on answer spaces, and monotonic functions." },
  { name: "Trees", slug: "trees", icon: "🌳", sort_order: 14, description: "Binary trees, traversals (inorder, preorder, postorder, level-order), height, and diameter." },
  { name: "Binary Search Trees", slug: "binary-search-trees", icon: "🌲", sort_order: 15, description: "BST properties, validation, search, insertion, and lowest common ancestor." },
  { name: "Heaps", slug: "heaps", icon: "🏔️", sort_order: 16, description: "Min-heaps, max-heaps, priority queues, and top-k elements problems." },
  { name: "Greedy Algorithms", slug: "greedy-algorithms", icon: "⚡", sort_order: 17, description: "Locally optimal choices, interval scheduling, jump game, and gas station." },
  { name: "Graphs", slug: "graphs", icon: "🕸️", sort_order: 18, description: "Adjacency lists, BFS, DFS, cycle detection, Dijkstra, and topological sort." },
  { name: "Dynamic Programming", slug: "dynamic-programming", icon: "🧩", sort_order: 19, description: "Memoization, tabulation, knapsack, LCS, LIS, and grid paths." },
  { name: "Tries", slug: "tries", icon: "🌲", sort_order: 20, description: "Prefix trees, autocomplete, dictionary lookup, and maximum XOR pairs." },
  { name: "Bit Manipulation", slug: "bit-manipulation", icon: "⚙️", sort_order: 21, description: "Bitwise AND, OR, XOR, shifts, counting set bits, and power of two." },
]

export const SEED_QUESTIONS = [
  // ── 1. PROGRAMMING BASICS ──────────────────────────────────────────────
  {
    title: "Check Even or Odd",
    difficulty: "Beginner",
    topic: "programming-basics",
    sort_order: 1,
    company: "infosys",
    description: "Given an integer n, return \"Even\" if the number is even, and \"Odd\" if the number is odd.",
    constraints: "-10^9 <= n <= 10^9",
    hints: "A number is even if n % 2 === 0.",
    solution_explanation: "Check the remainder when divided by 2.",
    snippet_js: "function solve(n) {\n  return n % 2 === 0 ? \"Even\" : \"Odd\";\n}",
    snippet_python: "def solve(n):\n    return \"Even\" if n % 2 == 0 else \"Odd\"",
    snippet_java: "class Solution {\n    public static String solve(int n) {\n        return n % 2 == 0 ? \"Even\" : \"Odd\";\n    }\n}",
    snippet_cpp: "string solve(int n) {\n    return n % 2 == 0 ? \"Even\" : \"Odd\";\n}",
    testCases: [
      { input: "[4]", expected_output: "\"Even\"", is_hidden: false },
      { input: "[7]", expected_output: "\"Odd\"", is_hidden: false },
      { input: "[0]", expected_output: "\"Even\"", is_hidden: true },
      { input: "[-3]", expected_output: "\"Odd\"", is_hidden: true },
    ]
  },
  {
    title: "Sum of First N Natural Numbers",
    difficulty: "Beginner",
    topic: "programming-basics",
    sort_order: 2,
    company: "tcs",
    description: "Given a positive integer n, calculate and return the sum of the first n natural numbers (1 + 2 + ... + n).",
    constraints: "1 <= n <= 10^5",
    hints: "You can either use a loop or the formula n * (n + 1) / 2.",
    solution_explanation: "Mathematical formula n * (n + 1) / 2 computes the sum in O(1) time.",
    snippet_js: "function solve(n) {\n  return (n * (n + 1)) / 2;\n}",
    snippet_python: "def solve(n):\n    return (n * (n + 1)) // 2",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        return (n * (n + 1)) / 2;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    return (n * (n + 1)) / 2;\n}",
    testCases: [
      { input: "[5]", expected_output: "15", is_hidden: false },
      { input: "[10]", expected_output: "55", is_hidden: false },
      { input: "[1]", expected_output: "1", is_hidden: true },
    ]
  },

  // ── 2. TIME AND SPACE COMPLEXITY ───────────────────────────────────────
  {
    title: "Count Operations in Nested Loops",
    difficulty: "Easy",
    topic: "time-and-space-complexity",
    sort_order: 1,
    company: "wipro",
    description: "Given an integer n, calculate how many times the inner loop body executes for: \nfor i from 1 to n:\n    for j from 1 to i:\n        count++\nReturn the total count.",
    constraints: "1 <= n <= 10^4",
    hints: "The inner loop runs 1 time, then 2 times, up to n times. Sum of 1 to n.",
    solution_explanation: "The total number of executions is 1 + 2 + ... + n = n*(n+1)/2.",
    snippet_js: "function solve(n) {\n  return (n * (n + 1)) / 2;\n}",
    snippet_python: "def solve(n):\n    return (n * (n + 1)) // 2",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        return (n * (n + 1)) / 2;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    return (n * (n + 1)) / 2;\n}",
    testCases: [
      { input: "[3]", expected_output: "6", is_hidden: false },
      { input: "[4]", expected_output: "10", is_hidden: false },
      { input: "[100]", expected_output: "5050", is_hidden: true },
    ]
  },

  // ── 3. ARRAYS (All 12 from User Spec) ───────────────────────────────────
  {
    title: "Find the Largest Element in an Array",
    difficulty: "Beginner",
    topic: "arrays",
    sort_order: 1,
    company: "google",
    description: "Given an array of integers nums, find and return the largest element in the array.\n\nExample:\nInput: nums = [1, 8, 7, 56, 90]\nOutput: 90",
    constraints: "1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9",
    hints: "Initialize max to nums[0], iterate through the array and update max whenever nums[i] > max.",
    solution_explanation: "A single linear scan through the array with O(n) time and O(1) space.",
    snippet_js: "function solve(nums) {\n  let maxVal = nums[0];\n  for (let x of nums) {\n    if (x > maxVal) maxVal = x;\n  }\n  return maxVal;\n}",
    snippet_python: "def solve(nums):\n    return max(nums)",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        int max = nums[0];\n        for (int x : nums) if (x > max) max = x;\n        return max;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    int mx = nums[0];\n    for (int x : nums) mx = max(mx, x);\n    return mx;\n}",
    testCases: [
      { input: "[[1, 8, 7, 56, 90]]", expected_output: "90", is_hidden: false },
      { input: "[[5, 5, 5]]", expected_output: "5", is_hidden: false },
      { input: "[[-10, -5, -2, -20]]", expected_output: "-2", is_hidden: true },
    ]
  },
  {
    title: "Find the Second Largest Element",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 2,
    company: "amazon",
    description: "Given an array of distinct integers nums, return the second largest element. If no second largest exists, return -1.\n\nExample:\nInput: nums = [12, 35, 1, 10, 34, 1]\nOutput: 34",
    constraints: "2 <= nums.length <= 10^5",
    hints: "Maintain two variables: largest and secondLargest in one pass.",
    solution_explanation: "Keep track of largest and secondLargest in a single pass of O(n).",
    snippet_js: "function solve(nums) {\n  let first = -Infinity, second = -Infinity;\n  for (let n of nums) {\n    if (n > first) {\n      second = first;\n      first = n;\n    } else if (n > second && n !== first) {\n      second = n;\n    }\n  }\n  return second === -Infinity ? -1 : second;\n}",
    snippet_python: "def solve(nums):\n    first, second = float('-inf'), float('-inf')\n    for n in nums:\n        if n > first:\n            second, first = first, n\n        elif n > second and n != first:\n            second = n\n    return -1 if second == float('-inf') else second",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;\n        for (int n : nums) {\n            if (n > first) {\n                second = first;\n                first = n;\n            } else if (n > second && n != first) {\n                second = n;\n            }\n        }\n        return second == Integer.MIN_VALUE ? -1 : second;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    int first = INT_MIN, second = INT_MIN;\n    for (int n : nums) {\n        if (n > first) { second = first; first = n; }\n        else if (n > second && n != first) { second = n; }\n    }\n    return second == INT_MIN ? -1 : second;\n}",
    testCases: [
      { input: "[[12, 35, 1, 10, 34, 1]]", expected_output: "34", is_hidden: false },
      { input: "[[10, 5, 10]]", expected_output: "5", is_hidden: false },
      { input: "[[10, 20]]", expected_output: "10", is_hidden: true },
    ]
  },
  {
    title: "Check if an Array Is Sorted",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 3,
    company: "microsoft",
    description: "Given an array of integers nums, return true if the array is sorted in non-decreasing order, otherwise return false.",
    constraints: "1 <= nums.length <= 10^5",
    hints: "Verify if nums[i] <= nums[i+1] for all indices 0 <= i < nums.length - 1.",
    solution_explanation: "Iterate from index 0 to n-2 and verify non-decreasing order.",
    snippet_js: "function solve(nums) {\n  for (let i = 0; i < nums.length - 1; i++) {\n    if (nums[i] > nums[i+1]) return false;\n  }\n  return true;\n}",
    snippet_python: "def solve(nums):\n    for i in range(len(nums) - 1):\n        if nums[i] > nums[i+1]:\n            return False\n    return True",
    snippet_java: "class Solution {\n    public static boolean solve(int[] nums) {\n        for (int i = 0; i < nums.length - 1; i++) {\n            if (nums[i] > nums[i+1]) return false;\n        }\n        return true;\n    }\n}",
    snippet_cpp: "bool solve(vector<int>& nums) {\n    for (size_t i = 0; i + 1 < nums.size(); ++i) {\n        if (nums[i] > nums[i+1]) return false;\n    }\n    return true;\n}",
    testCases: [
      { input: "[[1, 2, 3, 4, 5]]", expected_output: "true", is_hidden: false },
      { input: "[[5, 4, 3, 2, 1]]", expected_output: "false", is_hidden: false },
      { input: "[[1, 2, 2, 3]]", expected_output: "true", is_hidden: true },
    ]
  },
  {
    title: "Remove Duplicates from a Sorted Array",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 4,
    company: "meta",
    description: "Given an integer array nums sorted in non-decreasing order, remove duplicates in-place such that each unique element appears only once. Return the number of unique elements.",
    constraints: "1 <= nums.length <= 3 * 10^4",
    hints: "Use two pointers: slow pointer marks unique boundary, fast pointer scans.",
    solution_explanation: "Two-pointer approach runs in O(n) time and O(1) extra space.",
    snippet_js: "function solve(nums) {\n  if (!nums.length) return 0;\n  let i = 0;\n  for (let j = 1; j < nums.length; j++) {\n    if (nums[j] !== nums[i]) {\n      i++;\n      nums[i] = nums[j];\n    }\n  }\n  return i + 1;\n}",
    snippet_python: "def solve(nums):\n    if not nums: return 0\n    i = 0\n    for j in range(1, len(nums)):\n        if nums[j] != nums[i]:\n            i += 1\n            nums[i] = nums[j]\n    return i + 1",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        if (nums.length == 0) return 0;\n        int i = 0;\n        for (int j = 1; j < nums.length; j++) {\n            if (nums[j] != nums[i]) {\n                i++;\n                nums[i] = nums[j];\n            }\n        }\n        return i + 1;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    if (nums.empty()) return 0;\n    int i = 0;\n    for (size_t j = 1; j < nums.size(); ++j) {\n        if (nums[j] != nums[i]) {\n            nums[++i] = nums[j];\n        }\n    }\n    return i + 1;\n}",
    testCases: [
      { input: "[[1, 1, 2]]", expected_output: "2", is_hidden: false },
      { input: "[[0,0,1,1,1,2,2,3,3,4]]", expected_output: "5", is_hidden: false },
      { input: "[[1]]", expected_output: "1", is_hidden: true },
    ]
  },
  {
    title: "Left Rotate an Array",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 5,
    company: "amazon",
    description: "Given an array of integers nums and an integer k, rotate the array to the left by k positions.\n\nExample:\nInput: nums = [1, 2, 3, 4, 5], k = 2\nOutput: [3, 4, 5, 1, 2]",
    constraints: "1 <= nums.length <= 10^5\n0 <= k <= 10^5",
    hints: "Normalize k = k % n. Slice from k to end, followed by 0 to k.",
    solution_explanation: "k %= nums.length, then concatenate slices or reverse subarrays.",
    snippet_js: "function solve(nums, k) {\n  k = k % nums.length;\n  return nums.slice(k).concat(nums.slice(0, k));\n}",
    snippet_python: "def solve(nums, k):\n    k %= len(nums)\n    return nums[k:] + nums[:k]",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums, int k) {\n        int n = nums.length;\n        k %= n;\n        int[] res = new int[n];\n        for (int i = 0; i < n; i++) {\n            res[i] = nums[(i + k) % n];\n        }\n        return res;\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums, int k) {\n    int n = nums.size();\n    k %= n;\n    vector<int> res(n);\n    for(int i = 0; i < n; i++) res[i] = nums[(i + k) % n];\n    return res;\n}",
    testCases: [
      { input: "[[1, 2, 3, 4, 5], 2]", expected_output: "[3,4,5,1,2]", is_hidden: false },
      { input: "[[1, 2, 3], 1]", expected_output: "[2,3,1]", is_hidden: false },
      { input: "[[10], 5]", expected_output: "[10]", is_hidden: true },
    ]
  },
  {
    title: "Move Zeroes to the End",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 6,
    company: "meta",
    description: "Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements.\n\nExample:\nInput: nums = [0, 1, 0, 3, 12]\nOutput: [1, 3, 12, 0, 0]",
    constraints: "1 <= nums.length <= 10^4",
    hints: "Track non-zero insertion index with a pointer.",
    solution_explanation: "Swap or overwrite non-zeros forward, then fill remaining slots with zeroes.",
    snippet_js: "function solve(nums) {\n  let nonZero = 0;\n  for (let i = 0; i < nums.length; i++) {\n    if (nums[i] !== 0) {\n      let temp = nums[nonZero];\n      nums[nonZero] = nums[i];\n      nums[i] = temp;\n      nonZero++;\n    }\n  }\n  return nums;\n}",
    snippet_python: "def solve(nums):\n    non_zero = 0\n    for i in range(len(nums)):\n        if nums[i] != 0:\n            nums[non_zero], nums[i] = nums[i], nums[non_zero]\n            non_zero += 1\n    return nums",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums) {\n        int nz = 0;\n        for (int i = 0; i < nums.length; i++) {\n            if (nums[i] != 0) {\n                int t = nums[nz];\n                nums[nz] = nums[i];\n                nums[i] = t;\n                nz++;\n            }\n        }\n        return nums;\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums) {\n    int nz = 0;\n    for(size_t i = 0; i < nums.size(); ++i) {\n        if(nums[i] != 0) swap(nums[nz++], nums[i]);\n    }\n    return nums;\n}",
    testCases: [
      { input: "[[0, 1, 0, 3, 12]]", expected_output: "[1,3,12,0,0]", is_hidden: false },
      { input: "[[0]]", expected_output: "[0]", is_hidden: false },
      { input: "[[1, 2, 3]]", expected_output: "[1,2,3]", is_hidden: true },
    ]
  },
  {
    title: "Find the Missing Number",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 7,
    company: "amazon",
    description: "Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.\n\nExample:\nInput: nums = [3, 0, 1]\nOutput: 2",
    constraints: "n == nums.length\n1 <= n <= 10^4",
    hints: "The expected sum from 0 to n is n * (n + 1) / 2. Subtract the actual sum.",
    solution_explanation: "Sum formula n*(n+1)/2 minus array sum returns the missing value in O(n) time.",
    snippet_js: "function solve(nums) {\n  const n = nums.length;\n  const expected = (n * (n + 1)) / 2;\n  const actual = nums.reduce((a, b) => a + b, 0);\n  return expected - actual;\n}",
    snippet_python: "def solve(nums):\n    n = len(nums)\n    return (n * (n + 1)) // 2 - sum(nums)",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        int n = nums.length;\n        int expected = (n * (n + 1)) / 2;\n        int sum = 0;\n        for (int x : nums) sum += x;\n        return expected - sum;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    int n = nums.size();\n    int expected = (n * (n + 1)) / 2;\n    int sum = 0;\n    for (int x : nums) sum += x;\n    return expected - sum;\n}",
    testCases: [
      { input: "[[3, 0, 1]]", expected_output: "2", is_hidden: false },
      { input: "[[0, 1]]", expected_output: "2", is_hidden: false },
      { input: "[[9,6,4,2,3,5,7,0,1]]", expected_output: "8", is_hidden: true },
    ]
  },
  {
    title: "Maximum Consecutive Ones",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 8,
    company: "google",
    description: "Given a binary array nums, return the maximum number of consecutive 1's in the array.\n\nExample:\nInput: nums = [1, 1, 0, 1, 1, 1]\nOutput: 3",
    constraints: "1 <= nums.length <= 10^5\nnums[i] is either 0 or 1",
    hints: "Maintain current count of consecutive ones and a maxCount so far.",
    solution_explanation: "Count 1s in a row; reset to 0 when encountering 0, keeping track of max.",
    snippet_js: "function solve(nums) {\n  let maxCount = 0, cur = 0;\n  for (let x of nums) {\n    if (x === 1) {\n      cur++;\n      if (cur > maxCount) maxCount = cur;\n    } else {\n      cur = 0;\n    }\n  }\n  return maxCount;\n}",
    snippet_python: "def solve(nums):\n    mx, cur = 0, 0\n    for x in nums:\n        if x == 1:\n            cur += 1\n            mx = max(mx, cur)\n        else:\n            cur = 0\n    return mx",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        int mx = 0, cur = 0;\n        for (int x : nums) {\n            if (x == 1) {\n                cur++;\n                if (cur > mx) mx = cur;\n            } else {\n                cur = 0;\n            }\n        }\n        return mx;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    int mx = 0, cur = 0;\n    for (int x : nums) {\n        if (x == 1) mx = max(mx, ++cur);\n        else cur = 0;\n    }\n    return mx;\n}",
    testCases: [
      { input: "[[1, 1, 0, 1, 1, 1]]", expected_output: "3", is_hidden: false },
      { input: "[[1, 0, 1, 1, 0, 1]]", expected_output: "2", is_hidden: false },
      { input: "[[0, 0, 0]]", expected_output: "0", is_hidden: true },
    ]
  },
  {
    title: "Two Sum",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 9,
    company: "google",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nExample:\nInput: nums = [2, 7, 11, 15], target = 9\nOutput: [0, 1]",
    constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9",
    hints: "Use a hash map to store previously seen numbers and their indices.",
    solution_explanation: "Store complement (target - nums[i]) in a hash map for O(n) lookup.",
    snippet_js: "function solve(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map.has(comp)) return [map.get(comp), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}",
    snippet_python: "def solve(nums, target):\n    mp = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in mp: return [mp[comp], i]\n        mp[num] = i\n    return []",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int comp = target - nums[i];\n            if (map.containsKey(comp)) return new int[]{map.get(comp), i};\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums, int target) {\n    unordered_map<int, int> mp;\n    for(int i = 0; i < (int)nums.size(); ++i) {\n        int comp = target - nums[i];\n        if(mp.count(comp)) return {mp[comp], i};\n        mp[nums[i]] = i;\n    }\n    return {};\n}",
    testCases: [
      { input: "[[2,7,11,15], 9]", expected_output: "[0,1]", is_hidden: false },
      { input: "[[3,2,4], 6]", expected_output: "[1,2]", is_hidden: false },
      { input: "[[3,3], 6]", expected_output: "[0,1]", is_hidden: true },
    ]
  },
  {
    title: "Maximum Subarray Sum",
    difficulty: "Medium",
    topic: "arrays",
    sort_order: 10,
    company: "amazon",
    description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nExample:\nInput: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\nOutput: 6\nExplanation: Subarray [4, -1, 2, 1] has the largest sum = 6.",
    constraints: "1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4",
    hints: "Use Kadane's algorithm: maintain currentSum = max(num, currentSum + num).",
    solution_explanation: "Kadane's algorithm runs in O(n) time and O(1) space.",
    snippet_js: "function solve(nums) {\n  let maxSoFar = nums[0];\n  let curr = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    curr = Math.max(nums[i], curr + nums[i]);\n    maxSoFar = Math.max(maxSoFar, curr);\n  }\n  return maxSoFar;\n}",
    snippet_python: "def solve(nums):\n    max_so_far = curr = nums[0]\n    for x in nums[1:]:\n        curr = max(x, curr + x)\n        max_so_far = max(max_so_far, curr)\n    return max_so_far",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        int maxSoFar = nums[0], curr = nums[0];\n        for (int i = 1; i < nums.length; i++) {\n            curr = Math.max(nums[i], curr + nums[i]);\n            maxSoFar = Math.max(maxSoFar, curr);\n        }\n        return maxSoFar;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    int maxSoFar = nums[0], curr = nums[0];\n    for (size_t i = 1; i < nums.size(); ++i) {\n        curr = max(nums[i], curr + nums[i]);\n        maxSoFar = max(maxSoFar, curr);\n    }\n    return maxSoFar;\n}",
    testCases: [
      { input: "[[-2,1,-3,4,-1,2,1,-5,4]]", expected_output: "6", is_hidden: false },
      { input: "[[1]]", expected_output: "1", is_hidden: false },
      { input: "[[5,4,-1,7,8]]", expected_output: "23", is_hidden: true },
    ]
  },
  {
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    topic: "arrays",
    sort_order: 11,
    company: "amazon",
    description: "You are given an array prices where prices[i] is the price of a given stock on the ith day. Return the maximum profit you can achieve by buying on one day and selling in the future. If no profit can be achieved, return 0.",
    constraints: "1 <= prices.length <= 10^5",
    hints: "Track minPrice seen so far and calculate profit = price - minPrice.",
    solution_explanation: "One pass tracking lowest price so far achieves O(n) time.",
    snippet_js: "function solve(prices) {\n  let minPrice = Infinity, maxProfit = 0;\n  for (let p of prices) {\n    if (p < minPrice) minPrice = p;\n    else if (p - minPrice > maxProfit) maxProfit = p - minPrice;\n  }\n  return maxProfit;\n}",
    snippet_python: "def solve(prices):\n    min_p, max_prof = float('inf'), 0\n    for p in prices:\n        if p < min_p: min_p = p\n        elif p - min_p > max_prof: max_prof = p - min_p\n    return max_prof",
    snippet_java: "class Solution {\n    public static int solve(int[] prices) {\n        int minP = Integer.MAX_VALUE, maxProf = 0;\n        for (int p : prices) {\n            if (p < minP) minP = p;\n            else if (p - minP > maxProf) maxProf = p - minP;\n        }\n        return maxProf;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& prices) {\n    int minP = INT_MAX, maxProf = 0;\n    for (int p : prices) {\n        if (p < minP) minP = p;\n        else maxProf = max(maxProf, p - minP);\n    }\n    return maxProf;\n}",
    testCases: [
      { input: "[[7,1,5,3,6,4]]", expected_output: "5", is_hidden: false },
      { input: "[[7,6,4,3,1]]", expected_output: "0", is_hidden: false },
      { input: "[[2,4,1]]", expected_output: "2", is_hidden: true },
    ]
  },
  {
    title: "Product of Array Except Self",
    difficulty: "Medium",
    topic: "arrays",
    sort_order: 12,
    company: "meta",
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].\nDo not use the division operator, and solve it in O(n) time.",
    constraints: "2 <= nums.length <= 10^5",
    hints: "Calculate prefix products going left-to-right, then suffix products going right-to-left.",
    solution_explanation: "Store prefix product in the output array, then multiply with running suffix product.",
    snippet_js: "function solve(nums) {\n  const n = nums.length;\n  const res = new Array(n).fill(1);\n  let left = 1;\n  for (let i = 0; i < n; i++) {\n    res[i] = left;\n    left *= nums[i];\n  }\n  let right = 1;\n  for (let i = n - 1; i >= 0; i--) {\n    res[i] *= right;\n    right *= nums[i];\n  }\n  return res;\n}",
    snippet_python: "def solve(nums):\n    n = len(nums)\n    res = [1] * n\n    left = 1\n    for i in range(n):\n        res[i] = left\n        left *= nums[i]\n    right = 1\n    for i in range(n - 1, -1, -1):\n        res[i] *= right\n        right *= nums[i]\n    return res",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums) {\n        int n = nums.length;\n        int[] res = new int[n];\n        int left = 1;\n        for (int i = 0; i < n; i++) {\n            res[i] = left;\n            left *= nums[i];\n        }\n        int right = 1;\n        for (int i = n - 1; i >= 0; i--) {\n            res[i] *= right;\n            right *= nums[i];\n        }\n        return res;\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums) {\n    int n = nums.size();\n    vector<int> res(n, 1);\n    int left = 1;\n    for(int i = 0; i < n; ++i) {\n        res[i] = left;\n        left *= nums[i];\n    }\n    int right = 1;\n    for(int i = n - 1; i >= 0; --i) {\n        res[i] *= right;\n        right *= nums[i];\n    }\n    return res;\n}",
    testCases: [
      { input: "[[1,2,3,4]]", expected_output: "[24,12,8,6]", is_hidden: false },
      { input: "[[-1,1,0,-3,3]]", expected_output: "[0,0,9,0,0]", is_hidden: false },
    ]
  },

  // ── 4. STRINGS ─────────────────────────────────────────────────────────
  {
    title: "Valid Palindrome",
    difficulty: "Easy",
    topic: "strings",
    sort_order: 1,
    company: "meta",
    description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nExample:\nInput: s = \"A man, a plan, a canal: Panama\"\nOutput: true",
    constraints: "1 <= s.length <= 2 * 10^5",
    hints: "Clean the string to lowercase alphanumeric, then use two pointers from front and back.",
    solution_explanation: "Regex replace [^a-z0-9] and compare reverse or two pointers.",
    snippet_js: "function solve(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}",
    snippet_python: "def solve(s):\n    import re\n    clean = re.sub(r'[^a-zA-Z0-9]', '', s).lower()\n    return clean == clean[::-1]",
    snippet_java: "class Solution {\n    public static boolean solve(String s) {\n        String clean = s.replaceAll(\"[^a-zA-Z0-9]\", \"\").toLowerCase();\n        return clean.equals(new StringBuilder(clean).reverse().toString());\n    }\n}",
    snippet_cpp: "bool solve(string s) {\n    string clean = \"\";\n    for (char c : s) if (isalnum(c)) clean += tolower(c);\n    string rev = clean;\n    reverse(rev.begin(), rev.end());\n    return clean == rev;\n}",
    testCases: [
      { input: "[\"A man, a plan, a canal: Panama\"]", expected_output: "true", is_hidden: false },
      { input: "[\"race a car\"]", expected_output: "false", is_hidden: false },
      { input: "[\" \"]", expected_output: "true", is_hidden: true },
    ]
  },
  {
    title: "Valid Anagram",
    difficulty: "Easy",
    topic: "strings",
    sort_order: 2,
    company: "uber",
    description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nExample:\nInput: s = \"anagram\", t = \"nagaram\"\nOutput: true",
    constraints: "1 <= s.length, t.length <= 5 * 10^4",
    hints: "Sort both strings or use character frequency counter array of size 26.",
    solution_explanation: "Frequency array comparison runs in O(n) time.",
    snippet_js: "function solve(s, t) {\n  if (s.length !== t.length) return false;\n  return s.split('').sort().join('') === t.split('').sort().join('');\n}",
    snippet_python: "def solve(s, t):\n    return sorted(s) == sorted(t)",
    snippet_java: "class Solution {\n    public static boolean solve(String s, String t) {\n        char[] a = s.toCharArray(), b = t.toCharArray();\n        Arrays.sort(a); Arrays.sort(b);\n        return Arrays.equals(a, b);\n    }\n}",
    snippet_cpp: "bool solve(string s, string t) {\n    if (s.length() != t.length()) return false;\n    sort(s.begin(), s.end());\n    sort(t.begin(), t.end());\n    return s == t;\n}",
    testCases: [
      { input: "[\"anagram\", \"nagaram\"]", expected_output: "true", is_hidden: false },
      { input: "[\"rat\", \"car\"]", expected_output: "false", is_hidden: false },
    ]
  },

  // ── 5. SEARCHING ───────────────────────────────────────────────────────
  {
    title: "Binary Search",
    difficulty: "Easy",
    topic: "searching",
    sort_order: 1,
    company: "microsoft",
    description: "Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.\n\nExample:\nInput: nums = [-1,0,3,5,9,12], target = 9\nOutput: 4",
    constraints: "1 <= nums.length <= 10^4",
    hints: "Maintain low and high pointers. Check mid = Math.floor((low + high) / 2).",
    solution_explanation: "O(log n) time binary search algorithm.",
    snippet_js: "function solve(nums, target) {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    let mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}",
    snippet_python: "def solve(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target: return mid\n        if nums[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1",
    snippet_java: "class Solution {\n    public static int solve(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums, int target) {\n    int low = 0, high = (int)nums.size() - 1;\n    while(low <= high) {\n        int mid = low + (high - low) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}",
    testCases: [
      { input: "[[-1,0,3,5,9,12], 9]", expected_output: "4", is_hidden: false },
      { input: "[[-1,0,3,5,9,12], 2]", expected_output: "-1", is_hidden: false },
      { input: "[[5], 5]", expected_output: "0", is_hidden: true },
    ]
  },

  // ── 6. SORTING ─────────────────────────────────────────────────────────
  {
    title: "Merge Two Sorted Arrays",
    difficulty: "Easy",
    topic: "sorting",
    sort_order: 1,
    company: "microsoft",
    description: "Given two sorted integer arrays arr1 and arr2, merge them into a single sorted array and return it.\n\nExample:\nInput: arr1 = [1, 3, 5], arr2 = [2, 4, 6]\nOutput: [1, 2, 3, 4, 5, 6]",
    constraints: "0 <= arr1.length, arr2.length <= 10^4",
    hints: "Use two pointers, picking the smaller element from arr1 or arr2 in each step.",
    solution_explanation: "Standard merge subroutine from Merge Sort in O(n + m) time.",
    snippet_js: "function solve(arr1, arr2) {\n  let i = 0, j = 0, res = [];\n  while (i < arr1.length && j < arr2.length) {\n    if (arr1[i] <= arr2[j]) res.push(arr1[i++]);\n    else res.push(arr2[j++]);\n  }\n  while (i < arr1.length) res.push(arr1[i++]);\n  while (j < arr2.length) res.push(arr2[j++]);\n  return res;\n}",
    snippet_python: "def solve(arr1, arr2):\n    return sorted(arr1 + arr2)",
    snippet_java: "class Solution {\n    public static int[] solve(int[] arr1, int[] arr2) {\n        int[] res = new int[arr1.length + arr2.length];\n        int i = 0, j = 0, k = 0;\n        while (i < arr1.length && j < arr2.length) {\n            res[k++] = (arr1[i] <= arr2[j]) ? arr1[i++] : arr2[j++];\n        }\n        while (i < arr1.length) res[k++] = arr1[i++];\n        while (j < arr2.length) res[k++] = arr2[j++];\n        return res;\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& arr1, vector<int>& arr2) {\n    vector<int> res;\n    size_t i = 0, j = 0;\n    while(i < arr1.size() && j < arr2.size()) {\n        if (arr1[i] <= arr2[j]) res.push_back(arr1[i++]);\n        else res.push_back(arr2[j++]);\n    }\n    while(i < arr1.size()) res.push_back(arr1[i++]);\n    while(j < arr2.size()) res.push_back(arr2[j++]);\n    return res;\n}",
    testCases: [
      { input: "[[1, 3, 5], [2, 4, 6]]", expected_output: "[1,2,3,4,5,6]", is_hidden: false },
      { input: "[[], [1]]", expected_output: "[1]", is_hidden: false },
      { input: "[[2], []]", expected_output: "[2]", is_hidden: true },
    ]
  },

  // ── 7. RECURSION ───────────────────────────────────────────────────────
  {
    title: "Fibonacci Number",
    difficulty: "Easy",
    topic: "recursion",
    sort_order: 1,
    company: "amazon",
    description: "The Fibonacci numbers form a sequence where F(0) = 0, F(1) = 1, and F(n) = F(n - 1) + F(n - 2) for n > 1. Given n, calculate F(n).",
    constraints: "0 <= n <= 30",
    hints: "Base cases: n=0 -> 0, n=1 -> 1. Otherwise recurse or iterate.",
    solution_explanation: "Can be solved recursively with memoization or iteratively in O(n).",
    snippet_js: "function solve(n) {\n  if (n <= 1) return n;\n  let a = 0, b = 1;\n  for (let i = 2; i <= n; i++) {\n    let c = a + b; a = b; b = c;\n  }\n  return b;\n}",
    snippet_python: "def solve(n):\n    if n <= 1: return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        if (n <= 1) return n;\n        int a = 0, b = 1;\n        for (int i = 2; i <= n; i++) {\n            int c = a + b; a = b; b = c;\n        }\n        return b;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    if (n <= 1) return n;\n    int a = 0, b = 1;\n    for(int i = 2; i <= n; ++i) {\n        int c = a + b; a = b; b = c;\n    }\n    return b;\n}",
    testCases: [
      { input: "[2]", expected_output: "1", is_hidden: false },
      { input: "[3]", expected_output: "2", is_hidden: false },
      { input: "[4]", expected_output: "3", is_hidden: false },
      { input: "[10]", expected_output: "55", is_hidden: true },
    ]
  },

  // ── 8. BACKTRACKING ────────────────────────────────────────────────────
  {
    title: "Generate Subsets Count",
    difficulty: "Medium",
    topic: "backtracking",
    sort_order: 1,
    company: "google",
    description: "Given an array of distinct integers nums, return the total count of power set (all subsets). Since each element has 2 choices (include or exclude), the count is 2^n.",
    constraints: "1 <= nums.length <= 20",
    hints: "Total number of subsets is 2^n where n is the length of array.",
    solution_explanation: "2 raised to power of array length.",
    snippet_js: "function solve(nums) {\n  return Math.pow(2, nums.length);\n}",
    snippet_python: "def solve(nums):\n    return 2 ** len(nums)",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        return (int)Math.pow(2, nums.length);\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    return 1 << nums.size();\n}",
    testCases: [
      { input: "[[1, 2, 3]]", expected_output: "8", is_hidden: false },
      { input: "[[0]]", expected_output: "2", is_hidden: false },
      { input: "[[1,2,3,4,5]]", expected_output: "32", is_hidden: true },
    ]
  },

  // ── 9. LINKED LISTS ────────────────────────────────────────────────────
  {
    title: "Reverse a Linked List Array Representation",
    difficulty: "Easy",
    topic: "linked-lists",
    sort_order: 1,
    company: "amazon",
    description: "Given an array representing node values of a singly-linked list, return the array representing the nodes in reversed order.\n\nExample:\nInput: head = [1, 2, 3, 4, 5]\nOutput: [5, 4, 3, 2, 1]",
    constraints: "0 <= head.length <= 5000",
    hints: "In a linked list, reverse pointers prev, curr, next. In array representation, reverse elements.",
    solution_explanation: "Reversing pointers in O(n) time.",
    snippet_js: "function solve(head) {\n  return [...head].reverse();\n}",
    snippet_python: "def solve(head):\n    return head[::-1]",
    snippet_java: "class Solution {\n    public static int[] solve(int[] head) {\n        int[] rev = new int[head.length];\n        for (int i = 0; i < head.length; i++) rev[i] = head[head.length - 1 - i];\n        return rev;\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& head) {\n    vector<int> rev = head;\n    reverse(rev.begin(), rev.end());\n    return rev;\n}",
    testCases: [
      { input: "[[1, 2, 3, 4, 5]]", expected_output: "[5,4,3,2,1]", is_hidden: false },
      { input: "[[1, 2]]", expected_output: "[2,1]", is_hidden: false },
      { input: "[[]]", expected_output: "[]", is_hidden: true },
    ]
  },

  // ── 10. STACKS ─────────────────────────────────────────────────────────
  {
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "stacks",
    sort_order: 1,
    company: "meta",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\nAn input string is valid if open brackets are closed by the same type of brackets in the correct order.\n\nExample:\nInput: s = \"()[]{}\"\nOutput: true",
    constraints: "1 <= s.length <= 10^4",
    hints: "Push open brackets to a stack; on closing bracket check if top matches.",
    solution_explanation: "LIFO stack matching in O(n) time.",
    snippet_js: "function solve(s) {\n  const stack = [];\n  const map = { ')': '(', '}': '{', ']': '[' };\n  for (let c of s) {\n    if (c === '(' || c === '{' || c === '[') stack.push(c);\n    else if (stack.pop() !== map[c]) return false;\n  }\n  return stack.length === 0;\n}",
    snippet_python: "def solve(s):\n    stack = []\n    mp = {')': '(', '}': '{', ']': '['}\n    for c in s:\n        if c in '({[': stack.append(c)\n        elif not stack or stack.pop() != mp[c]: return False\n    return len(stack) == 0",
    snippet_java: "class Solution {\n    public static boolean solve(String s) {\n        Stack<Character> stack = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(' || c == '{' || c == '[') stack.push(c);\n            else {\n                if (stack.isEmpty()) return false;\n                char top = stack.pop();\n                if (c == ')' && top != '(') return false;\n                if (c == '}' && top != '{') return false;\n                if (c == ']' && top != '[') return false;\n            }\n        }\n        return stack.isEmpty();\n    }\n}",
    snippet_cpp: "bool solve(string s) {\n    stack<char> st;\n    for(char c : s) {\n        if (c == '(' || c == '{' || c == '[') st.push(c);\n        else {\n            if (st.empty()) return false;\n            char top = st.top(); st.pop();\n            if (c == ')' && top != '(') return false;\n            if (c == '}' && top != '{') return false;\n            if (c == ']' && top != '[') return false;\n        }\n    }\n    return st.empty();\n}",
    testCases: [
      { input: "[\"()[]{}\"]", expected_output: "true", is_hidden: false },
      { input: "[\"(]\"]", expected_output: "false", is_hidden: false },
      { input: "[\"([{}])\"]", expected_output: "true", is_hidden: true },
    ]
  },

  // ── 11. QUEUES ─────────────────────────────────────────────────────────
  {
    title: "Implement First Non-Repeating Character",
    difficulty: "Medium",
    topic: "queues",
    sort_order: 1,
    company: "amazon",
    description: "Given a string s, find the first non-repeating character in it and return its index. If it does not exist, return -1.\n\nExample:\nInput: s = \"leetcode\"\nOutput: 0",
    constraints: "1 <= s.length <= 10^5",
    hints: "Count frequency of each character, then find the first character with frequency 1.",
    solution_explanation: "Use a map/queue to maintain characters and occurrences.",
    snippet_js: "function solve(s) {\n  const freq = {};\n  for (let c of s) freq[c] = (freq[c] || 0) + 1;\n  for (let i = 0; i < s.length; i++) {\n    if (freq[s[i]] === 1) return i;\n  }\n  return -1;\n}",
    snippet_python: "def solve(s):\n    from collections import Counter\n    counts = Counter(s)\n    for i, c in enumerate(s):\n        if counts[c] == 1: return i\n    return -1",
    snippet_java: "class Solution {\n    public static int solve(String s) {\n        int[] count = new int[26];\n        for (char c : s.toCharArray()) count[c - 'a']++;\n        for (int i = 0; i < s.length(); i++) {\n            if (count[s.charAt(i) - 'a'] == 1) return i;\n        }\n        return -1;\n    }\n}",
    snippet_cpp: "int solve(string s) {\n    int count[26] = {0};\n    for(char c : s) count[c - 'a']++;\n    for(int i = 0; i < (int)s.size(); ++i) {\n        if(count[s[i] - 'a'] == 1) return i;\n    }\n    return -1;\n}",
    testCases: [
      { input: "[\"leetcode\"]", expected_output: "0", is_hidden: false },
      { input: "[\"loveleetcode\"]", expected_output: "2", is_hidden: false },
      { input: "[\"aabb\"]", expected_output: "-1", is_hidden: true },
    ]
  },

  // ── 12. HASHING ────────────────────────────────────────────────────────
  {
    title: "Find Frequency of Elements",
    difficulty: "Easy",
    topic: "hashing",
    sort_order: 1,
    company: "google",
    description: "Given an array of integers nums and an integer k, return how many times k appears in nums.\n\nExample:\nInput: nums = [1, 2, 2, 3, 2, 4], k = 2\nOutput: 3",
    constraints: "1 <= nums.length <= 10^5",
    hints: "Count matches in a single loop or query a hash map.",
    solution_explanation: "Linear scan or hash frequency lookup.",
    snippet_js: "function solve(nums, k) {\n  let count = 0;\n  for (let x of nums) if (x === k) count++;\n  return count;\n}",
    snippet_python: "def solve(nums, k):\n    return nums.count(k)",
    snippet_java: "class Solution {\n    public static int solve(int[] nums, int k) {\n        int count = 0;\n        for (int x : nums) if (x == k) count++;\n        return count;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums, int k) {\n    int count = 0;\n    for(int x : nums) if (x == k) count++;\n    return count;\n}",
    testCases: [
      { input: "[[1, 2, 2, 3, 2, 4], 2]", expected_output: "3", is_hidden: false },
      { input: "[[1, 3, 5], 2]", expected_output: "0", is_hidden: false },
      { input: "[[5, 5, 5, 5], 5]", expected_output: "4", is_hidden: true },
    ]
  },

  // ── 13. BINARY SEARCH ──────────────────────────────────────────────────
  {
    title: "Search Insert Position",
    difficulty: "Easy",
    topic: "binary-search",
    sort_order: 1,
    company: "google",
    description: "Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be if it were inserted in order.\nMust be O(log n).\n\nExample:\nInput: nums = [1, 3, 5, 6], target = 5\nOutput: 2",
    constraints: "1 <= nums.length <= 10^4",
    hints: "Classic lower_bound binary search.",
    solution_explanation: "Binary search returning the low pointer index.",
    snippet_js: "function solve(nums, target) {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    let mid = Math.floor((low + high) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return low;\n}",
    snippet_python: "def solve(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target: return mid\n        if nums[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return low",
    snippet_java: "class Solution {\n    public static int solve(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return low;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums, int target) {\n    int low = 0, high = (int)nums.size() - 1;\n    while(low <= high) {\n        int mid = low + (high - low) / 2;\n        if(nums[mid] == target) return mid;\n        if(nums[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return low;\n}",
    testCases: [
      { input: "[[1, 3, 5, 6], 5]", expected_output: "2", is_hidden: false },
      { input: "[[1, 3, 5, 6], 2]", expected_output: "1", is_hidden: false },
      { input: "[[1, 3, 5, 6], 7]", expected_output: "4", is_hidden: true },
    ]
  },

  // ── 14. TREES ──────────────────────────────────────────────────────────
  {
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    topic: "trees",
    sort_order: 1,
    company: "amazon",
    description: "Given the level-order array representation of a binary tree (where null or -1 denotes a missing child), return its maximum depth.\nFor a tree array where length is n, depth can be computed as floor(log2(n)) + 1.\n\nExample:\nInput: tree = [3, 9, 20, 15, 7]\nOutput: 3",
    constraints: "0 <= tree.length <= 10^4",
    hints: "The depth of an array binary tree with size n is floor(log2(n)) + 1.",
    solution_explanation: "For an array with n nodes, depth is floor(log2(n)) + 1.",
    snippet_js: "function solve(tree) {\n  if (!tree.length) return 0;\n  return Math.floor(Math.log2(tree.length)) + 1;\n}",
    snippet_python: "def solve(tree):\n    import math\n    if not tree: return 0\n    return int(math.log2(len(tree))) + 1",
    snippet_java: "class Solution {\n    public static int solve(int[] tree) {\n        if (tree.length == 0) return 0;\n        return (int)(Math.log(tree.length) / Math.log(2)) + 1;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& tree) {\n    if (tree.empty()) return 0;\n    return (int)log2(tree.size()) + 1;\n}",
    testCases: [
      { input: "[[3, 9, 20, 15, 7]]", expected_output: "3", is_hidden: false },
      { input: "[[1, 2]]", expected_output: "2", is_hidden: false },
      { input: "[[]]", expected_output: "0", is_hidden: true },
    ]
  },

  // ── 15. BINARY SEARCH TREES ────────────────────────────────────────────
  {
    title: "Search in a Binary Search Tree",
    difficulty: "Easy",
    topic: "binary-search-trees",
    sort_order: 1,
    company: "microsoft",
    description: "Given a sorted array representing an in-order traversal of a BST and a target val, return true if val exists in the BST, otherwise false.\n\nExample:\nInput: bst = [2, 4, 7, 8, 9], val = 7\nOutput: true",
    constraints: "1 <= bst.length <= 10^4",
    hints: "Since the in-order traversal of a BST is strictly increasing, use binary search.",
    solution_explanation: "Binary search in sorted in-order array runs in O(log n).",
    snippet_js: "function solve(bst, val) {\n  let low = 0, high = bst.length - 1;\n  while (low <= high) {\n    let mid = Math.floor((low + high) / 2);\n    if (bst[mid] === val) return true;\n    if (bst[mid] < val) low = mid + 1;\n    else high = mid - 1;\n  }\n  return false;\n}",
    snippet_python: "def solve(bst, val):\n    return val in bst",
    snippet_java: "class Solution {\n    public static boolean solve(int[] bst, int val) {\n        for (int x : bst) if (x == val) return true;\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(vector<int>& bst, int val) {\n    return binary_search(bst.begin(), bst.end(), val);\n}",
    testCases: [
      { input: "[[2, 4, 7, 8, 9], 7]", expected_output: "true", is_hidden: false },
      { input: "[[2, 4, 7, 8, 9], 5]", expected_output: "false", is_hidden: false },
      { input: "[[1], 1]", expected_output: "true", is_hidden: true },
    ]
  },

  // ── 16. HEAPS ──────────────────────────────────────────────────────────
  {
    title: "Kth Largest Element in an Array",
    difficulty: "Medium",
    topic: "heaps",
    sort_order: 1,
    company: "meta",
    description: "Given an integer array nums and an integer k, return the kth largest element in the array.\n\nExample:\nInput: nums = [3, 2, 1, 5, 6, 4], k = 2\nOutput: 5",
    constraints: "1 <= k <= nums.length <= 10^5",
    hints: "Sort the array descending or maintain a min-heap of size k.",
    solution_explanation: "Sort in descending order and return index k-1.",
    snippet_js: "function solve(nums, k) {\n  nums.sort((a, b) => b - a);\n  return nums[k - 1];\n}",
    snippet_python: "def solve(nums, k):\n    nums.sort(reverse=True)\n    return nums[k - 1]",
    snippet_java: "class Solution {\n    public static int solve(int[] nums, int k) {\n        Arrays.sort(nums);\n        return nums[nums.length - k];\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums, int k) {\n    sort(nums.rbegin(), nums.rend());\n    return nums[k - 1];\n}",
    testCases: [
      { input: "[[3, 2, 1, 5, 6, 4], 2]", expected_output: "5", is_hidden: false },
      { input: "[[3,2,3,1,2,4,5,5,6], 4]", expected_output: "4", is_hidden: false },
      { input: "[[1], 1]", expected_output: "1", is_hidden: true },
    ]
  },

  // ── 17. GREEDY ALGORITHMS ──────────────────────────────────────────────
  {
    title: "Assign Cookies",
    difficulty: "Easy",
    topic: "greedy-algorithms",
    sort_order: 1,
    company: "google",
    description: "Assume you are an awesome parent and want to give your children some cookies. Each child i has a greed factor g[i], and each cookie j has a size s[j]. If s[j] >= g[i], you can assign cookie j to child i. Maximize the number of contented children.",
    constraints: "1 <= g.length, s.length <= 3 * 10^4",
    hints: "Sort both greed factors g and cookie sizes s. Match smallest sufficient cookie to least greedy child.",
    solution_explanation: "Greedy matching of sorted arrays in O(n log n).",
    snippet_js: "function solve(g, s) {\n  g.sort((a, b) => a - b);\n  s.sort((a, b) => a - b);\n  let i = 0, j = 0;\n  while (i < g.length && j < s.length) {\n    if (s[j] >= g[i]) i++;\n    j++;\n  }\n  return i;\n}",
    snippet_python: "def solve(g, s):\n    g.sort(); s.sort()\n    i = j = 0\n    while i < len(g) and j < len(s):\n        if s[j] >= g[i]: i += 1\n        j += 1\n    return i",
    snippet_java: "class Solution {\n    public static int solve(int[] g, int[] s) {\n        Arrays.sort(g); Arrays.sort(s);\n        int i = 0, j = 0;\n        while (i < g.length && j < s.length) {\n            if (s[j] >= g[i]) i++;\n            j++;\n        }\n        return i;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& g, vector<int>& s) {\n    sort(g.begin(), g.end()); sort(s.begin(), s.end());\n    size_t i = 0, j = 0;\n    while(i < g.size() && j < s.size()) {\n        if (s[j] >= g[i]) i++;\n        j++;\n    }\n    return i;\n}",
    testCases: [
      { input: "[[1, 2, 3], [1, 1]]", expected_output: "1", is_hidden: false },
      { input: "[[1, 2], [1, 2, 3]]", expected_output: "2", is_hidden: false },
      { input: "[[3, 4], [1, 2]]", expected_output: "0", is_hidden: true },
    ]
  },

  // ── 18. GRAPHS ─────────────────────────────────────────────────────────
  {
    title: "Find if Path Exists in Graph",
    difficulty: "Easy",
    topic: "graphs",
    sort_order: 1,
    company: "amazon",
    description: "There is a bi-directional graph with n vertices, labeled from 0 to n - 1. Given the edges array and two vertices source and destination, determine if there is a valid path between source and destination.\n\nExample:\nInput: n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2\nOutput: true",
    constraints: "1 <= n <= 2 * 10^5",
    hints: "Use BFS or DFS traversal from source, checking if destination is visited.",
    solution_explanation: "BFS/DFS or Disjoint Set Union (DSU) in O(V + E) time.",
    snippet_js: "function solve(n, edges, source, destination) {\n  if (source === destination) return true;\n  const adj = Array.from({ length: n }, () => []);\n  for (let [u, v] of edges) {\n    adj[u].push(v); adj[v].push(u);\n  }\n  const visited = new Set([source]);\n  const q = [source];\n  while (q.length) {\n    const node = q.shift();\n    if (node === destination) return true;\n    for (let neighbor of adj[node]) {\n      if (!visited.has(neighbor)) {\n        visited.add(neighbor);\n        q.push(neighbor);\n      }\n    }\n  }\n  return false;\n}",
    snippet_python: "def solve(n, edges, source, destination):\n    if source == destination: return True\n    from collections import defaultdict, deque\n    adj = defaultdict(list)\n    for u, v in edges:\n        adj[u].append(v); adj[v].append(u)\n    visited = {source}\n    q = deque([source])\n    while q:\n        node = q.popleft()\n        if node == destination: return True\n        for nxt in adj[node]:\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append(nxt)\n    return False",
    snippet_java: "class Solution {\n    public static boolean solve(int n, int[][] edges, int source, int destination) {\n        if (source == destination) return true;\n        List<List<Integer>> adj = new ArrayList<>();\n        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());\n        for (int[] e : edges) {\n            adj.get(e[0]).add(e[1]);\n            adj.get(e[1]).add(e[0]);\n        }\n        boolean[] vis = new boolean[n];\n        Queue<Integer> q = new LinkedList<>();\n        q.offer(source); vis[source] = true;\n        while (!q.isEmpty()) {\n            int curr = q.poll();\n            if (curr == destination) return true;\n            for (int nxt : adj.get(curr)) {\n                if (!vis[nxt]) {\n                    vis[nxt] = true;\n                    q.offer(nxt);\n                }\n            }\n        }\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(int n, vector<vector<int>>& edges, int source, int destination) {\n    if (source == destination) return true;\n    vector<vector<int>> adj(n);\n    for(auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n    vector<bool> vis(n, false);\n    queue<int> q;\n    q.push(source); vis[source] = true;\n    while(!q.empty()) {\n        int curr = q.front(); q.pop();\n        if (curr == destination) return true;\n        for (int nxt : adj[curr]) {\n            if (!vis[nxt]) { vis[nxt] = true; q.push(nxt); }\n        }\n    }\n    return false;\n}",
    testCases: [
      { input: "[3, [[0,1],[1,2],[2,0]], 0, 2]", expected_output: "true", is_hidden: false },
      { input: "[6, [[0,1],[0,2],[3,5],[5,4],[4,3]], 0, 5]", expected_output: "false", is_hidden: false },
    ]
  },

  // ── 19. DYNAMIC PROGRAMMING ────────────────────────────────────────────
  {
    title: "Climbing Stairs",
    difficulty: "Easy",
    topic: "dynamic-programming",
    sort_order: 1,
    company: "amazon",
    description: "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?\n\nExample:\nInput: n = 3\nOutput: 3\nExplanation: 1+1+1, 1+2, 2+1.",
    constraints: "1 <= n <= 45",
    hints: "dp[i] = dp[i-1] + dp[i-2], equivalent to Fibonacci numbers.",
    solution_explanation: "Standard DP transition dp[i] = dp[i-1] + dp[i-2].",
    snippet_js: "function solve(n) {\n  if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) {\n    let c = a + b;\n    a = b; b = c;\n  }\n  return b;\n}",
    snippet_python: "def solve(n):\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        if (n <= 2) return n;\n        int a = 1, b = 2;\n        for (int i = 3; i <= n; i++) {\n            int c = a + b; a = b; b = c;\n        }\n        return b;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    if (n <= 2) return n;\n    int a = 1, b = 2;\n    for(int i = 3; i <= n; ++i) {\n        int c = a + b; a = b; b = c;\n    }\n    return b;\n}",
    testCases: [
      { input: "[2]", expected_output: "2", is_hidden: false },
      { input: "[3]", expected_output: "3", is_hidden: false },
      { input: "[5]", expected_output: "8", is_hidden: true },
    ]
  },

  // ── 20. TRIES ──────────────────────────────────────────────────────────
  {
    title: "Prefix Matching Count",
    difficulty: "Medium",
    topic: "tries",
    sort_order: 1,
    company: "google",
    description: "Given a list of words and a search prefix, return how many words start with the given prefix.\n\nExample:\nInput: words = [\"apple\", \"app\", \"apricot\", \"banana\"], prefix = \"app\"\nOutput: 2",
    constraints: "1 <= words.length <= 10^4",
    hints: "In a Trie, traverse down the prefix nodes and count leaf descendants. Or filter with startsWith.",
    solution_explanation: "Count words where word.startsWith(prefix).",
    snippet_js: "function solve(words, prefix) {\n  return words.filter(w => w.startsWith(prefix)).length;\n}",
    snippet_python: "def solve(words, prefix):\n    return sum(1 for w in words if w.startswith(prefix))",
    snippet_java: "class Solution {\n    public static int solve(String[] words, String prefix) {\n        int count = 0;\n        for (String w : words) if (w.startsWith(prefix)) count++;\n        return count;\n    }\n}",
    snippet_cpp: "int solve(vector<string>& words, string prefix) {\n    int count = 0;\n    for(const auto& w : words) {\n        if (w.rfind(prefix, 0) == 0) count++;\n    }\n    return count;\n}",
    testCases: [
      { input: "[[\"apple\", \"app\", \"apricot\", \"banana\"], \"app\"]", expected_output: "2", is_hidden: false },
      { input: "[[\"cat\", \"dog\", \"bird\"], \"ca\"]", expected_output: "1", is_hidden: false },
      { input: "[[\"test\", \"team\"], \"z\"]", expected_output: "0", is_hidden: true },
    ]
  },

  // ── 21. BIT MANIPULATION ───────────────────────────────────────────────
  {
    title: "Number of 1 Bits",
    difficulty: "Easy",
    topic: "bit-manipulation",
    sort_order: 1,
    company: "microsoft",
    description: "Given a positive integer n, write a function that returns the number of set bits (1s) it has.\n\nExample:\nInput: n = 11 (binary 1011)\nOutput: 3",
    constraints: "1 <= n <= 2^31 - 1",
    hints: "Use Brian Kernighan's algorithm: n = n & (n - 1) clears the lowest set bit.",
    solution_explanation: "Loop while n != 0: count++, n &= (n - 1).",
    snippet_js: "function solve(n) {\n  let count = 0;\n  while (n > 0) {\n    n &= (n - 1);\n    count++;\n  }\n  return count;\n}",
    snippet_python: "def solve(n):\n    count = 0\n    while n > 0:\n        n &= (n - 1)\n        count += 1\n    return count",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        int count = 0;\n        while (n > 0) {\n            n &= (n - 1);\n            count++;\n        }\n        return count;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    int count = 0;\n    while(n > 0) {\n        n &= (n - 1);\n        count++;\n    }\n    return count;\n}",
    testCases: [
      { input: "[11]", expected_output: "3", is_hidden: false },
      { input: "[128]", expected_output: "1", is_hidden: false },
      { input: "[7]", expected_output: "3", is_hidden: true },
    ]
  },
]

export const SEED_INTERVIEW_QUESTIONS = [
  // Google
  { company: "google", category: "DSA Interview", role: "Software Development Engineer", question: "Given a directed graph, how would you detect a cycle? Explain both DFS with 3-color states and Kahn's Algorithm.", sample_answer: "Cycle detection in directed graph can be performed with 3 states (UNVISITED=0, VISITING=1, VISITED=2). If during DFS we encounter a node in VISITING state, a back edge exists indicating a cycle.", difficulty: "Hard" },
  { company: "google", category: "System Design Interview", role: "Software Development Engineer", question: "How would you design a distributed URL shortening service like TinyURL at Google scale (100M URLs per day)?", sample_answer: "Estimate storage (100M/day * 500 bytes = 50GB/day), use base62 encoding with a distributed counter or pre-generated KGS (Key Generation Service) to prevent collisions. Employ caching (Redis) for hot URLs.", difficulty: "Hard" },
  // Amazon
  { company: "amazon", category: "HR Interview", role: "Software Development Engineer", question: "Describe a time when you had to make a tough decision under ambiguous circumstances and tight deadlines. (Customer Obsession / Bias for Action)", sample_answer: "Used STAR method: Situation, Task, Action (prioritized critical user checkout flow, consulted customer error logs), and Result (shipped MVP with 0 downtime).", difficulty: "Medium" },
  { company: "amazon", category: "DSA Interview", role: "Software Development Engineer", question: "Explain how you would find the median from a continuous data stream of incoming integers.", sample_answer: "Maintain two heaps: a max-heap for lower half and min-heap for upper half. Balance sizes such that max-heap size is equal or at most 1 larger than min-heap.", difficulty: "Hard" },
  // Microsoft
  { company: "microsoft", category: "OOPs Interview", role: "Software Development Engineer", question: "Explain the SOLID principles with practical examples in C++ or Java.", sample_answer: "S: Single Responsibility, O: Open/Closed (extend via interfaces), L: Liskov Substitution, I: Interface Segregation, D: Dependency Inversion (depend on abstractions).", difficulty: "Medium" },
  { company: "microsoft", category: "Operating Systems Interview", role: "Software Development Engineer", question: "What is the difference between a process and a thread? Explain context switching overhead.", sample_answer: "A process has its own dedicated virtual address space and resources. Threads share process memory, making thread context switches faster due to less TLB cache invalidation.", difficulty: "Medium" },
  // Meta
  { company: "meta", category: "Technical Interview", role: "Frontend Developer", question: "How does the React 18 Concurrent Mode work and how does Virtual DOM diffing achieve O(n) performance?", sample_answer: "React diffs based on heuristics: elements of different types produce different trees, keys identify persistent elements. Concurrent Mode uses time-slicing and fiber priority lanes.", difficulty: "Medium" },
  // TCS / Infosys / Wipro / Accenture
  { company: "tcs", category: "DBMS Interview", role: "Software Development Engineer", question: "Explain ACID properties and the difference between clustered and non-clustered index.", sample_answer: "Atomicity, Consistency, Isolation, Durability. Clustered index determines physical storage order of rows (only one per table); non-clustered creates separate lookup structure.", difficulty: "Easy" },
  { company: "infosys", category: "Computer Networks Interview", role: "Full Stack Developer", question: "Explain the TCP 3-way handshake and what happens when you enter a URL in a browser.", sample_answer: "SYN -> SYN-ACK -> ACK. Browser flow: DNS lookup -> TCP handshake -> TLS handshake -> HTTP GET -> Server processing -> DOM parsing and rendering.", difficulty: "Easy" },
]

async function seedAll() {
  console.log("🌱 Starting full seeding for DSA Platform & AI Interview...")
  await syncDb()

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await User.findOrCreate({
      where: { email: process.env.ADMIN_EMAIL },
      defaults: {
        name: "Platform Administrator",
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
        role: "admin",
        credits: 99999,
        target_role: "System Architect",
        preparation_goal: "Manage Platform",
      },
    })
  }

  // 2. Seed all 21 DSA Topics
  for (const topicData of ALL_21_TOPICS) {
    const [topic, created] = await DsaTopic.findOrCreate({
      where: { slug: topicData.slug },
      defaults: topicData,
    })
    if (!created) {
      await topic.update(topicData)
    }
  }
  console.log(`✅ All ${ALL_21_TOPICS.length} DSA topics seeded!`)

  // 3. Seed Questions & Test Cases
  let qCount = 0
  let tcCount = 0
  for (const q of SEED_QUESTIONS) {
    let question = await Question.findOne({ where: { title: q.title } })
    if (!question) {
      question = await Question.create({
        title: q.title,
        difficulty: q.difficulty,
        topic: q.topic,
        sort_order: q.sort_order,
        company: q.company || "google",
        description: q.description,
        constraints: q.constraints,
        hints: q.hints,
        solution_explanation: q.solution_explanation,
        snippet_js: q.snippet_js,
        snippet_python: q.snippet_python,
        snippet_java: q.snippet_java,
        snippet_cpp: q.snippet_cpp,
      })
      qCount++
    } else {
      await question.update({
        difficulty: q.difficulty,
        topic: q.topic,
        sort_order: q.sort_order,
        company: q.company || "google",
        description: q.description,
        constraints: q.constraints,
        hints: q.hints,
        solution_explanation: q.solution_explanation,
        snippet_js: q.snippet_js,
        snippet_python: q.snippet_python,
        snippet_java: q.snippet_java,
        snippet_cpp: q.snippet_cpp,
      })
    }

    // Upsert test cases
    await QuestionTestCase.destroy({ where: { question_id: question.id } })
    if (q.testCases && q.testCases.length > 0) {
      for (const tc of q.testCases) {
        await QuestionTestCase.create({
          question_id: question.id,
          input: tc.input,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden || false,
        })
        tcCount++
      }
    }
  }
  console.log(`✅ Seeded/Updated ${qCount} questions and ${tcCount} test cases!`)

  // 4. Seed Interview Question Bank
  let iqCount = 0
  for (const iq of SEED_INTERVIEW_QUESTIONS) {
    const existing = await InterviewQuestionBank.findOne({
      where: { company: iq.company, question: iq.question },
    })
    if (!existing) {
      await InterviewQuestionBank.create(iq)
      iqCount++
    }
  }
  console.log(`✅ Seeded ${iqCount} curated company interview questions!`)

  console.log("🎉 Seeding completed successfully!")
  process.exit(0)
}

seedAll().catch((err) => {
  console.error("Seeding error:", err)
  process.exit(1)
})
