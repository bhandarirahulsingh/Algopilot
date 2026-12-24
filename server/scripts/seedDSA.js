import dotenv from "dotenv"
dotenv.config()
import { syncDb, sequelize, DsaTopic, Question, QuestionTestCase } from "../models/index.js"

const TOPICS = [
  { name: "Arrays", slug: "arrays", icon: "🔢", sort_order: 1 },
  { name: "Strings", slug: "strings", icon: "🔤", sort_order: 2 },
  { name: "Linked Lists", slug: "linked-lists", icon: "🔗", sort_order: 3 },
  { name: "Stacks & Queues", slug: "stacks-queues", icon: "📚", sort_order: 4 },
  { name: "Binary Trees", slug: "binary-trees", icon: "🌳", sort_order: 5 },
  { name: "Binary Search", slug: "binary-search", icon: "🔍", sort_order: 6 },
  { name: "Hashing", slug: "hashing", icon: "🗂️", sort_order: 7 },
  { name: "Dynamic Programming", slug: "dynamic-programming", icon: "⚡", sort_order: 8 },
  { name: "Graphs", slug: "graphs", icon: "🕸️", sort_order: 9 },
  { name: "Sorting", slug: "sorting", icon: "🔃", sort_order: 10 },
]

const QUESTIONS = [
  // ─── ARRAYS ───────────────────────────────────────────────────
  {
    title: "Two Sum",
    difficulty: "Easy",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: nums[0] + nums[1] = 2 + 7 = 9",
    topic: "arrays",
    company: "google",
    snippet_js: "function solve(nums, target) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(nums, target):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums, int target) {\n    // Write your solution here\n    return {};\n}",
    testCases: [
      { input: "[[2,7,11,15], 9]", expected_output: "[0,1]", is_hidden: false },
      { input: "[[3,2,4], 6]", expected_output: "[1,2]", is_hidden: false },
      { input: "[[3,3], 6]", expected_output: "[0,1]", is_hidden: true },
    ],
  },
  {
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    description: "You are given an array prices where prices[i] is the price of a given stock on the ith day.\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\nReturn the maximum profit you can achieve. If you cannot achieve any profit, return 0.\n\nExample:\nInput: prices = [7,1,5,3,6,4]\nOutput: 5\nExplanation: Buy on day 2 (price=1) and sell on day 5 (price=6), profit = 6-1 = 5.",
    topic: "arrays",
    company: "amazon",
    snippet_js: "function solve(prices) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(prices):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] prices) {\n        // Write your solution here\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& prices) {\n    // Write your solution here\n    return 0;\n}",
    testCases: [
      { input: "[[7,1,5,3,6,4]]", expected_output: "5", is_hidden: false },
      { input: "[[7,6,4,3,1]]", expected_output: "0", is_hidden: false },
      { input: "[[2,4,1]]", expected_output: "2", is_hidden: true },
    ],
  },
  {
    title: "Maximum Subarray",
    difficulty: "Medium",
    description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nExample:\nInput: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6\nExplanation: The subarray [4,-1,2,1] has the largest sum 6.",
    topic: "arrays",
    company: "google",
    snippet_js: "function solve(nums) {\n  // Write your solution here (Kadane's Algorithm)\n  \n}",
    snippet_python: "def solve(nums):\n    # Write your solution here (Kadane's Algorithm)\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    // Write your solution here\n    return 0;\n}",
    testCases: [
      { input: "[[-2,1,-3,4,-1,2,1,-5,4]]", expected_output: "6", is_hidden: false },
      { input: "[[1]]", expected_output: "1", is_hidden: false },
      { input: "[[5,4,-1,7,8]]", expected_output: "23", is_hidden: true },
    ],
  },
  {
    title: "Contains Duplicate",
    difficulty: "Easy",
    description: "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.\n\nExample:\nInput: nums = [1,2,3,1]\nOutput: true",
    topic: "arrays",
    company: "amazon",
    snippet_js: "function solve(nums) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(nums):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static boolean solve(int[] nums) {\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(vector<int>& nums) {\n    return false;\n}",
    testCases: [
      { input: "[[1,2,3,1]]", expected_output: "true", is_hidden: false },
      { input: "[[1,2,3,4]]", expected_output: "false", is_hidden: false },
      { input: "[[1,1,1,3,3,4,3,2,4,2]]", expected_output: "true", is_hidden: true },
    ],
  },
  {
    title: "Product of Array Except Self",
    difficulty: "Medium",
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].\nThe product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.\nYou must write an algorithm that runs in O(n) time and without using the division operation.\n\nExample:\nInput: nums = [1,2,3,4]\nOutput: [24,12,8,6]",
    topic: "arrays",
    company: "facebook",
    snippet_js: "function solve(nums) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(nums):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums) {\n    return {};\n}",
    testCases: [
      { input: "[[1,2,3,4]]", expected_output: "[24,12,8,6]", is_hidden: false },
      { input: "[[-1,1,0,-3,3]]", expected_output: "[0,0,9,0,0]", is_hidden: false },
    ],
  },

  // ─── STRINGS ──────────────────────────────────────────────────
  {
    title: "Valid Palindrome",
    difficulty: "Easy",
    description: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\nGiven a string s, return true if it is a palindrome, or false otherwise.\n\nExample:\nInput: s = \"A man, a plan, a canal: Panama\"\nOutput: true",
    topic: "strings",
    company: "microsoft",
    snippet_js: "function solve(s) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(s):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static boolean solve(String s) {\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(string s) {\n    return false;\n}",
    testCases: [
      { input: "[\"A man, a plan, a canal: Panama\"]", expected_output: "true", is_hidden: false },
      { input: "[\"race a car\"]", expected_output: "false", is_hidden: false },
      { input: "[\" \"]", expected_output: "true", is_hidden: true },
    ],
  },
  {
    title: "Reverse String",
    difficulty: "Easy",
    description: "Write a function that reverses a string. The input is given as an array of characters s.\nYou must do this by modifying the input array in-place with O(1) extra memory.\n\nFor this problem, return the reversed string directly.\n\nExample:\nInput: s = \"hello\"\nOutput: \"olleh\"",
    topic: "strings",
    company: "google",
    snippet_js: "function solve(s) {\n  // Return the reversed string\n  \n}",
    snippet_python: "def solve(s):\n    # Return the reversed string\n    pass",
    snippet_java: "class Solution {\n    public static String solve(String s) {\n        return \"\";\n    }\n}",
    snippet_cpp: "string solve(string s) {\n    return \"\";\n}",
    testCases: [
      { input: "[\"hello\"]", expected_output: "\"olleh\"", is_hidden: false },
      { input: "[\"Hannah\"]", expected_output: "\"hannaH\"", is_hidden: false },
      { input: "[\"abcde\"]", expected_output: "\"edcba\"", is_hidden: true },
    ],
  },
  {
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    description: "Given a string s, find the length of the longest substring without repeating characters.\n\nExample:\nInput: s = \"abcabcbb\"\nOutput: 3\nExplanation: The answer is \"abc\", with the length of 3.",
    topic: "strings",
    company: "amazon",
    snippet_js: "function solve(s) {\n  // Write your solution here (Sliding Window)\n  \n}",
    snippet_python: "def solve(s):\n    # Write your solution here (Sliding Window)\n    pass",
    snippet_java: "class Solution {\n    public static int solve(String s) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(string s) {\n    return 0;\n}",
    testCases: [
      { input: "[\"abcabcbb\"]", expected_output: "3", is_hidden: false },
      { input: "[\"bbbbb\"]", expected_output: "1", is_hidden: false },
      { input: "[\"pwwkew\"]", expected_output: "3", is_hidden: true },
    ],
  },

  // ─── LINKED LISTS ─────────────────────────────────────────────
  {
    title: "Reverse Linked List",
    difficulty: "Easy",
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list values as an array.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]",
    topic: "linked-lists",
    company: "microsoft",
    snippet_js: "function solve(head) {\n  // head is an array representing linked list\n  // Return reversed array\n  \n}",
    snippet_python: "def solve(head):\n    # head is a list representing linked list\n    # Return reversed list\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] head) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int> head) {\n    return {};\n}",
    testCases: [
      { input: "[[1,2,3,4,5]]", expected_output: "[5,4,3,2,1]", is_hidden: false },
      { input: "[[1,2]]", expected_output: "[2,1]", is_hidden: false },
      { input: "[[1]]", expected_output: "[1]", is_hidden: true },
    ],
  },
  {
    title: "Middle of Linked List",
    difficulty: "Easy",
    description: "Given the head of a singly linked list (as an array), return the value at the middle node.\nIf there are two middle nodes, return the second middle node's value.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: 3",
    topic: "linked-lists",
    company: "amazon",
    snippet_js: "function solve(head) {\n  // Return the middle element value\n  \n}",
    snippet_python: "def solve(head):\n    # Return the middle element value\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] head) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(vector<int> head) {\n    return 0;\n}",
    testCases: [
      { input: "[[1,2,3,4,5]]", expected_output: "3", is_hidden: false },
      { input: "[[1,2,3,4,5,6]]", expected_output: "4", is_hidden: false },
      { input: "[[1]]", expected_output: "1", is_hidden: true },
    ],
  },
  {
    title: "Merge Two Sorted Lists",
    difficulty: "Medium",
    description: "You are given the heads of two sorted linked lists (as arrays) list1 and list2.\nMerge the two lists into one sorted list and return it as an array.\n\nExample:\nInput: list1 = [1,2,4], list2 = [1,3,4]\nOutput: [1,1,2,3,4,4]",
    topic: "linked-lists",
    company: "google",
    snippet_js: "function solve(list1, list2) {\n  // Merge two sorted arrays and return merged sorted array\n  \n}",
    snippet_python: "def solve(list1, list2):\n    # Merge two sorted arrays\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] list1, int[] list2) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int> list1, vector<int> list2) {\n    return {};\n}",
    testCases: [
      { input: "[[1,2,4],[1,3,4]]", expected_output: "[1,1,2,3,4,4]", is_hidden: false },
      { input: "[[],[]]", expected_output: "[]", is_hidden: false },
      { input: "[[],[0]]", expected_output: "[0]", is_hidden: true },
    ],
  },

  // ─── STACKS & QUEUES ──────────────────────────────────────────
  {
    title: "Valid Parentheses",
    difficulty: "Easy",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n\nExample:\nInput: s = \"()[]{}\"\nOutput: true",
    topic: "stacks-queues",
    company: "amazon",
    snippet_js: "function solve(s) {\n  // Write your solution here (use a Stack)\n  \n}",
    snippet_python: "def solve(s):\n    # Write your solution here (use a Stack)\n    pass",
    snippet_java: "class Solution {\n    public static boolean solve(String s) {\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(string s) {\n    return false;\n}",
    testCases: [
      { input: "[\"()[]{}\"]", expected_output: "true", is_hidden: false },
      { input: "[\"(]\"]", expected_output: "false", is_hidden: false },
      { input: "[\"{[]}\"]", expected_output: "true", is_hidden: true },
    ],
  },
  {
    title: "Min Stack",
    difficulty: "Medium",
    description: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.\nFor this problem, given an array of operations, return the results of getMin() calls.\n\nOperations: array of [\"push\",val], [\"pop\"], [\"top\"], [\"getMin\"]\n\nExample:\nInput: ops = [[\"push\",5],[\"push\",3],[\"getMin\"],[\"pop\"],[\"getMin\"]]\nOutput: [3,5]",
    topic: "stacks-queues",
    company: "google",
    snippet_js: "function solve(ops) {\n  // Simulate MinStack, return array of getMin results\n  const results = [];\n  // Write your solution here\n  return results;\n}",
    snippet_python: "def solve(ops):\n    results = []\n    # Write your solution here\n    return results",
    snippet_java: "class Solution {\n    public static int[] solve(String[][] ops) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<pair<string,int>> ops) {\n    return {};\n}",
    testCases: [
      { input: "[[[\"push\",5],[\"push\",3],[\"getMin\"],[\"pop\"],[\"getMin\"]]]", expected_output: "[3,5]", is_hidden: false },
      { input: "[[[\"push\",2],[\"push\",0],[\"push\",3],[\"getMin\"],[\"pop\"],[\"getMin\"]]]", expected_output: "[0,0]", is_hidden: true },
    ],
  },

  // ─── BINARY TREES ─────────────────────────────────────────────
  {
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    description: "Given the root of a binary tree (as a level-order array where -1 means null), return its maximum depth.\n\nExample:\nInput: root = [3,9,20,-1,-1,15,7]\nOutput: 3",
    topic: "binary-trees",
    company: "amazon",
    snippet_js: "function solve(root) {\n  // root is level-order array, -1 means null\n  // Return max depth\n  if (!root || root.length === 0) return 0;\n  \n}",
    snippet_python: "def solve(root):\n    # root is level-order list, -1 means null\n    if not root:\n        return 0\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] root) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(vector<int> root) {\n    return 0;\n}",
    testCases: [
      { input: "[[3,9,20,-1,-1,15,7]]", expected_output: "3", is_hidden: false },
      { input: "[[1,-1,2]]", expected_output: "2", is_hidden: false },
      { input: "[[]]", expected_output: "0", is_hidden: true },
    ],
  },
  {
    title: "Invert Binary Tree",
    difficulty: "Easy",
    description: "Given the root of a binary tree (level-order array), invert the tree, and return the level-order array of the inverted tree. Use -1 for null nodes.\n\nExample:\nInput: root = [4,2,7,1,3,6,9]\nOutput: [4,7,2,9,6,3,1]",
    topic: "binary-trees",
    company: "google",
    snippet_js: "function solve(root) {\n  // Return inverted tree as level-order array\n  \n}",
    snippet_python: "def solve(root):\n    # Return inverted tree as level-order list\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] root) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int> root) {\n    return {};\n}",
    testCases: [
      { input: "[[4,2,7,1,3,6,9]]", expected_output: "[4,7,2,9,6,3,1]", is_hidden: false },
      { input: "[[2,1,3]]", expected_output: "[2,3,1]", is_hidden: false },
    ],
  },
  {
    title: "Level Order Traversal",
    difficulty: "Medium",
    description: "Given the root of a binary tree (level-order array), return the level order traversal of its nodes' values (i.e., from left to right, level by level) as a 2D array.\n\nExample:\nInput: root = [3,9,20,-1,-1,15,7]\nOutput: [[3],[9,20],[15,7]]",
    topic: "binary-trees",
    company: "microsoft",
    snippet_js: "function solve(root) {\n  // Return 2D array of level-order traversal\n  \n}",
    snippet_python: "def solve(root):\n    # Return 2D list of level-order traversal\n    pass",
    snippet_java: "class Solution {\n    public static int[][] solve(int[] root) {\n        return new int[][]{};\n    }\n}",
    snippet_cpp: "vector<vector<int>> solve(vector<int> root) {\n    return {};\n}",
    testCases: [
      { input: "[[3,9,20,-1,-1,15,7]]", expected_output: "[[3],[9,20],[15,7]]", is_hidden: false },
      { input: "[[1]]", expected_output: "[[1]]", is_hidden: false },
    ],
  },

  // ─── BINARY SEARCH ────────────────────────────────────────────
  {
    title: "Binary Search",
    difficulty: "Easy",
    description: "Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, return its index. Otherwise, return -1.\nYou must write an algorithm with O(log n) runtime complexity.\n\nExample:\nInput: nums = [-1,0,3,5,9,12], target = 9\nOutput: 4",
    topic: "binary-search",
    company: "google",
    snippet_js: "function solve(nums, target) {\n  // Write Binary Search here\n  \n}",
    snippet_python: "def solve(nums, target):\n    # Write Binary Search here\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] nums, int target) {\n        return -1;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums, int target) {\n    return -1;\n}",
    testCases: [
      { input: "[[-1,0,3,5,9,12], 9]", expected_output: "4", is_hidden: false },
      { input: "[[-1,0,3,5,9,12], 2]", expected_output: "-1", is_hidden: false },
      { input: "[[5], 5]", expected_output: "0", is_hidden: true },
    ],
  },
  {
    title: "Find First and Last Position",
    difficulty: "Medium",
    description: "Given an array of integers nums sorted in non-decreasing order, find the starting and ending position of a given target value.\nIf target is not found in the array, return [-1, -1].\nYou must write an algorithm with O(log n) runtime complexity.\n\nExample:\nInput: nums = [5,7,7,8,8,10], target = 8\nOutput: [3,4]",
    topic: "binary-search",
    company: "amazon",
    snippet_js: "function solve(nums, target) {\n  // Return [first, last] positions\n  \n}",
    snippet_python: "def solve(nums, target):\n    # Return [first, last] positions\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums, int target) {\n        return new int[]{-1,-1};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums, int target) {\n    return {-1,-1};\n}",
    testCases: [
      { input: "[[5,7,7,8,8,10], 8]", expected_output: "[3,4]", is_hidden: false },
      { input: "[[5,7,7,8,8,10], 6]", expected_output: "[-1,-1]", is_hidden: false },
      { input: "[[], 0]", expected_output: "[-1,-1]", is_hidden: true },
    ],
  },

  // ─── HASHING ──────────────────────────────────────────────────
  {
    title: "Valid Anagram",
    difficulty: "Easy",
    description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nExample:\nInput: s = \"anagram\", t = \"nagaram\"\nOutput: true",
    topic: "hashing",
    company: "amazon",
    snippet_js: "function solve(s, t) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(s, t):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static boolean solve(String s, String t) {\n        return false;\n    }\n}",
    snippet_cpp: "bool solve(string s, string t) {\n    return false;\n}",
    testCases: [
      { input: "[\"anagram\", \"nagaram\"]", expected_output: "true", is_hidden: false },
      { input: "[\"rat\", \"car\"]", expected_output: "false", is_hidden: false },
      { input: "[\"a\", \"a\"]", expected_output: "true", is_hidden: true },
    ],
  },
  {
    title: "Group Anagrams",
    difficulty: "Medium",
    description: "Given an array of strings strs, group the anagrams together. You can return the answer in any order.\n\nExample:\nInput: strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]\nOutput: [[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]",
    topic: "hashing",
    company: "facebook",
    snippet_js: "function solve(strs) {\n  // Group anagrams together\n  \n}",
    snippet_python: "def solve(strs):\n    # Group anagrams together\n    pass",
    snippet_java: "class Solution {\n    public static String[][] solve(String[] strs) {\n        return new String[][]{};\n    }\n}",
    snippet_cpp: "vector<vector<string>> solve(vector<string>& strs) {\n    return {};\n}",
    testCases: [
      { input: "[[\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]]", expected_output: "[[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]", is_hidden: false },
      { input: "[[\"\"]]", expected_output: "[[\"\"]]", is_hidden: true },
    ],
  },

  // ─── DYNAMIC PROGRAMMING ──────────────────────────────────────
  {
    title: "Climbing Stairs",
    difficulty: "Easy",
    description: "You are climbing a staircase. It takes n steps to reach the top.\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?\n\nExample:\nInput: n = 3\nOutput: 3\nExplanation: 1+1+1, 1+2, 2+1",
    topic: "dynamic-programming",
    company: "amazon",
    snippet_js: "function solve(n) {\n  // Write your solution here (DP / Fibonacci)\n  \n}",
    snippet_python: "def solve(n):\n    # Write your solution here (DP / Fibonacci)\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int n) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(int n) {\n    return 0;\n}",
    testCases: [
      { input: "[2]", expected_output: "2", is_hidden: false },
      { input: "[3]", expected_output: "3", is_hidden: false },
      { input: "[5]", expected_output: "8", is_hidden: true },
    ],
  },
  {
    title: "House Robber",
    difficulty: "Medium",
    description: "You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and it will automatically contact the police if two adjacent houses are broken into on the same night.\nGiven an integer array nums representing the amount of money of each house, return the maximum amount of money you can rob tonight without alerting the police.\n\nExample:\nInput: nums = [2,7,9,3,1]\nOutput: 12",
    topic: "dynamic-programming",
    company: "google",
    snippet_js: "function solve(nums) {\n  // Write your solution here\n  \n}",
    snippet_python: "def solve(nums):\n    # Write your solution here\n    pass",
    snippet_java: "class Solution {\n    public static int solve(int[] nums) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(vector<int>& nums) {\n    return 0;\n}",
    testCases: [
      { input: "[[1,2,3,1]]", expected_output: "4", is_hidden: false },
      { input: "[[2,7,9,3,1]]", expected_output: "12", is_hidden: false },
      { input: "[[2,1,1,2]]", expected_output: "4", is_hidden: true },
    ],
  },
  {
    title: "Longest Common Subsequence",
    difficulty: "Hard",
    description: "Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.\nA subsequence is a new string generated from the original string with some characters deleted without changing the relative order of the remaining characters.\n\nExample:\nInput: text1 = \"abcde\", text2 = \"ace\"\nOutput: 3\nExplanation: The longest common subsequence is \"ace\" and its length is 3.",
    topic: "dynamic-programming",
    company: "amazon",
    snippet_js: "function solve(text1, text2) {\n  // Write your 2D DP solution here\n  \n}",
    snippet_python: "def solve(text1, text2):\n    # Write your 2D DP solution here\n    pass",
    snippet_java: "class Solution {\n    public static int solve(String text1, String text2) {\n        return 0;\n    }\n}",
    snippet_cpp: "int solve(string text1, string text2) {\n    return 0;\n}",
    testCases: [
      { input: "[\"abcde\", \"ace\"]", expected_output: "3", is_hidden: false },
      { input: "[\"abc\", \"abc\"]", expected_output: "3", is_hidden: false },
      { input: "[\"abc\", \"def\"]", expected_output: "0", is_hidden: true },
    ],
  },

  // ─── SORTING ──────────────────────────────────────────────────
  {
    title: "Sort Array",
    difficulty: "Easy",
    description: "Given an array of integers nums, sort the array in ascending order and return it. You must solve the problem without using any built-in sort function in your implementation logic — implement your own sorting algorithm.\n\nExample:\nInput: nums = [5,2,3,1]\nOutput: [1,2,3,5]",
    topic: "sorting",
    company: "google",
    snippet_js: "function solve(nums) {\n  // Implement your own sort (bubble, selection, merge, etc.)\n  \n}",
    snippet_python: "def solve(nums):\n    # Implement your own sort\n    pass",
    snippet_java: "class Solution {\n    public static int[] solve(int[] nums) {\n        return new int[]{};\n    }\n}",
    snippet_cpp: "vector<int> solve(vector<int>& nums) {\n    return {};\n}",
    testCases: [
      { input: "[[5,2,3,1]]", expected_output: "[1,2,3,5]", is_hidden: false },
      { input: "[[5,1,1,2,0,0]]", expected_output: "[0,0,1,1,2,5]", is_hidden: false },
      { input: "[[-4,0,7,4,9,-5,-1,0,-7,-1]]", expected_output: "[-7,-5,-4,-1,-1,0,0,4,7,9]", is_hidden: true },
    ],
  },
  {
    title: "Merge Intervals",
    difficulty: "Medium",
    description: "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.\n\nExample:\nInput: intervals = [[1,3],[2,6],[8,10],[15,18]]\nOutput: [[1,6],[8,10],[15,18]]",
    topic: "sorting",
    company: "amazon",
    snippet_js: "function solve(intervals) {\n  // Sort and merge overlapping intervals\n  \n}",
    snippet_python: "def solve(intervals):\n    # Sort and merge overlapping intervals\n    pass",
    snippet_java: "class Solution {\n    public static int[][] solve(int[][] intervals) {\n        return new int[][]{};\n    }\n}",
    snippet_cpp: "vector<vector<int>> solve(vector<vector<int>>& intervals) {\n    return {};\n}",
    testCases: [
      { input: "[[[1,3],[2,6],[8,10],[15,18]]]", expected_output: "[[1,6],[8,10],[15,18]]", is_hidden: false },
      { input: "[[[1,4],[4,5]]]", expected_output: "[[1,5]]", is_hidden: false },
    ],
  },
]

async function seed() {
  try {
    console.log("🔄 Connecting to MySQL...")
    await syncDb()

    console.log("🌱 Seeding DSA Topics...")
    await DsaTopic.destroy({ where: {} })
    await DsaTopic.bulkCreate(TOPICS)
    console.log(`✅ ${TOPICS.length} topics seeded`)

    console.log("🌱 Seeding DSA Questions...")
    // Clear existing DSA questions (topic is not null)
    const { Op } = await import("sequelize")
    await QuestionTestCase.destroy({
      where: {},
      include: [{ model: Question, where: { topic: { [Op.ne]: null } } }],
    })
    await Question.destroy({ where: { topic: { [Op.ne]: null } } })

    for (const q of QUESTIONS) {
      const { testCases, ...questionData } = q
      const created = await Question.create(questionData)
      for (const tc of testCases) {
        await QuestionTestCase.create({
          question_id: created.id,
          input: tc.input,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })
      }
    }

    console.log(`✅ ${QUESTIONS.length} questions seeded`)
    console.log("🎉 Seed complete!")
    process.exit(0)
  } catch (err) {
    console.error("❌ Seed error:", err.message)
    process.exit(1)
  }
}

seed()
