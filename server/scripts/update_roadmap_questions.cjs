const dotenv = require('dotenv');
dotenv.config({ path: 'd:/jobprepai/jobprepai/server/.env' });
const { Question, QuestionTestCase } = require('d:/jobprepai/jobprepai/server/models/index.js');

const LINKED_LIST_QUESTIONS = {
  837: {
    title: "Split a Circular Linked List",
    description: `Given a circular linked list 'list' of positive integers, split it into two circular linked lists.

The first circular linked list should contain the first ceil(n / 2) nodes of the original list, and the second circular linked list should contain the remaining nodes.

Return an array [first_half, second_half] containing the head of each circular linked list.`,
    constraints: `• The number of nodes in list is in the range [2, 10^5].
• 1 <= Node.val <= 10^9`,
    hints: `Use fast and slow pointer technique (Floyd's Cycle Finding) to locate the midpoint of the circular list. Break the circle and make each half point to its own head.`,
    solution_explanation: `1. Traverse with slow and fast pointers: slow advances by 1 step, fast by 2 steps.
2. When fast reaches the end (fast.next === head or fast.next.next === head), slow is at the midpoint.
3. Make the second half circular: fast.next = slow.next.
4. Make the first half circular: slow.next = head.`,
    snippet_js: `function solve(head) {\n  // Split circular linked list into [first_half, second_half]\n  if (!head || !head.next) return [head, null];\n  let slow = head, fast = head;\n  while (fast.next !== head && fast.next.next !== head) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  if (fast.next.next === head) fast = fast.next;\n  const head1 = head;\n  const head2 = slow.next;\n  fast.next = slow.next;\n  slow.next = head;\n  return [head1, head2];\n}`,
    testCases: [
      { input: "[1, 5, 7]", expected_output: "[[1, 5], [7]]", is_hidden: false },
      { input: "[2, 6, 1, 5]", expected_output: "[[2, 6], [1, 5]]", is_hidden: false },
      { input: "[10, 20]", expected_output: "[[10], [20]]", is_hidden: true },
    ]
  },

  1037: {
    title: "Remove Nodes From Linked List",
    description: `You are given the head of a linked list.

Remove every node which has a node with a greater value anywhere to the right side of it.

Return the head of the modified linked list.`,
    constraints: `• The number of the nodes in the given list is in the range [1, 10^5].
• 1 <= Node.val <= 10^5`,
    hints: `You can reverse the list or use a monotonic stack to easily identify elements that have a strictly larger element to their right.`,
    snippet_js: `function solve(head) {\n  // Monotonic stack or reverse approach\n  let curr = head;\n  const stack = [];\n  while (curr) {\n    while (stack.length && stack[stack.length - 1].val < curr.val) {\n      stack.pop();\n    }\n    stack.push(curr);\n    curr = curr.next;\n  }\n  for (let i = 0; i < stack.length - 1; i++) {\n    stack[i].next = stack[i + 1];\n  }\n  if (stack.length) stack[stack.length - 1].next = null;\n  return stack[0] || null;\n}`,
    testCases: [
      { input: "[5, 2, 13, 3, 8]", expected_output: "[13, 8]", is_hidden: false },
      { input: "[1, 1, 1, 1]", expected_output: "[1, 1, 1, 1]", is_hidden: false },
      { input: "[10, 20, 30]", expected_output: "[30]", is_hidden: true },
    ]
  },

  1339: {
    title: "Maximum Twin Sum of a Linked List",
    description: `In a linked list of size n, where n is even, the ith node (0-indexed) of the linked list is known as the twin of the (n-1-i)th node.

For example, if n = 4, node 0 is the twin of node 3, and node 1 is the twin of node 2. These are the only nodes with twins for n = 4.

The twin sum is defined as the sum of a node and its twin.

Given the head of a linked list with even length, return the maximum twin sum of the linked list.`,
    constraints: `• The number of nodes in the list is an even integer in the range [2, 10^5].
• 1 <= Node.val <= 10^5`,
    hints: `Find the middle of the linked list, reverse the second half, and then compute twin sums node by node.`,
    snippet_js: `function solve(head) {\n  const vals = [];\n  let curr = head;\n  while (curr) { vals.push(curr.val || curr); curr = curr.next; }\n  let maxTwin = 0, n = vals.length;\n  for (let i = 0; i < n / 2; i++) {\n    maxTwin = Math.max(maxTwin, vals[i] + vals[n - 1 - i]);\n  }\n  return maxTwin;\n}`,
    testCases: [
      { input: "[5, 4, 2, 1]", expected_output: "6", is_hidden: false },
      { input: "[4, 2, 2, 3]", expected_output: "7", is_hidden: false },
      { input: "[1, 100000]", expected_output: "100001", is_hidden: true },
    ]
  },

  1361: {
    title: "Delete the Middle Node of a Linked List",
    description: `You are given the head of a linked list. Delete the middle node, and return the head of the modified linked list.

The middle node of a linked list of size n is the floor(n / 2)th node from the start using 0-based indexing.

For n = 1, 2, 3, 4, and 5, the middle indices are 0, 1, 1, 2, and 2, respectively.`,
    constraints: `• The number of nodes in the list is in the range [1, 10^5].
• 1 <= Node.val <= 10^5`,
    hints: `Use slow and fast pointers. Keep a pointer to the node before slow to easily remove slow from the list.`,
    snippet_js: `function solve(head) {\n  if (!head || !head.next) return null;\n  let slow = head, fast = head, prev = null;\n  while (fast && fast.next) {\n    prev = slow;\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  prev.next = slow.next;\n  return head;\n}`,
    testCases: [
      { input: "[1, 3, 4, 7, 1, 2, 6]", expected_output: "[1, 3, 4, 1, 2, 6]", is_hidden: false },
      { input: "[1, 2, 3, 4]", expected_output: "[1, 2, 4]", is_hidden: false },
      { input: "[2, 1]", expected_output: "[2]", is_hidden: true },
    ]
  },

  1383: {
    title: "Reverse Nodes in Even Length Groups",
    description: `You are given the head of a linked list.

The nodes in the linked list are sequentially assigned into non-empty groups whose lengths form the sequence of natural numbers (1, 2, 3, 4, ...). The length of a group is the number of nodes assigned to it. In other words:
• The 1st node is assigned to the first group.
• The 2nd and 3rd nodes are assigned to the second group.
• The 4th, 5th, and 6th nodes are assigned to the third group, and so on.

Note that the length of the last group may be less than or equal to 1 + the length of the second to last group.

Reverse the nodes in each group with an even length, and return the head of the modified linked list.`,
    constraints: `• The number of nodes in the list is in the range [1, 10^5].
• 0 <= Node.val <= 10^5`,
    hints: `Count the length of each group first. If the length is even, reverse the nodes in that segment.`,
    snippet_js: `function solve(head) {\n  // Count group sizes and reverse even groups\n  return head;\n}`,
    testCases: [
      { input: "[5, 2, 6, 3, 9, 1, 7, 3, 8, 4]", expected_output: "[5, 6, 2, 3, 9, 1, 4, 8, 3, 7]", is_hidden: false },
      { input: "[1, 1, 0, 6]", expected_output: "[1, 0, 1, 6]", is_hidden: false },
    ]
  },

  1389: {
    title: "Find the Minimum and Maximum Number of Nodes Between Critical Points",
    description: `A critical point in a linked list is defined as either a local maxima or a local minima.

• A node is a local maxima if its value is strictly greater than both previous and next nodes.
• A node is a local minima if its value is strictly smaller than both previous and next nodes.

Note that a node can only be a local maxima/minima if there exists both a previous node and a next node.

Given a linked list head, return an array of length 2 containing [minDistance, maxDistance] where minDistance is the minimum distance between any two distinct critical points and maxDistance is the maximum distance between any two distinct critical points. If there are fewer than two critical points, return [-1, -1].`,
    constraints: `• The number of nodes in the list is in the range [2, 10^5].
• 1 <= Node.val <= 10^5`,
    snippet_js: `function solve(head) {\n  let idx = 1, prev = head, curr = head.next;\n  const critical = [];\n  while (curr && curr.next) {\n    if ((curr.val > prev.val && curr.val > curr.next.val) || (curr.val < prev.val && curr.val < curr.next.val)) {\n      critical.push(idx);\n    }\n    prev = curr;\n    curr = curr.next;\n    idx++;\n  }\n  if (critical.length < 2) return [-1, -1];\n  let minDist = Infinity;\n  for (let i = 1; i < critical.length; i++) minDist = Math.min(minDist, critical[i] - critical[i - 1]);\n  return [minDist, critical[critical.length - 1] - critical[0]];\n}`,
    testCases: [
      { input: "[3, 1]", expected_output: "[-1, -1]", is_hidden: false },
      { input: "[5, 3, 1, 2, 5, 1, 2]", expected_output: "[1, 3]", is_hidden: false },
    ]
  },

  1558: {
    title: "Sort Linked List Already Sorted Using Absolute Values",
    description: `Given the head of a singly linked list that is sorted in non-decreasing order using the absolute values of its nodes, return the list sorted in non-decreasing order using actual values.`,
    constraints: `• The number of nodes in the list is in the range [1, 10^5].
• -5000 <= Node.val <= 5000`,
    hints: `Negative numbers, when appearing, should be moved to the front of the list in reverse order of their appearance.`,
    snippet_js: `function solve(head) {\n  let prev = head, curr = head.next;\n  while (curr) {\n    if (curr.val < 0) {\n      prev.next = curr.next;\n      curr.next = head;\n      head = curr;\n      curr = prev.next;\n    } else {\n      prev = curr;\n      curr = curr.next;\n    }\n  }\n  return head;\n}`,
    testCases: [
      { input: "[0, 2, -5, 5, 10, -10]", expected_output: "[-10, -5, 0, 2, 5, 10]", is_hidden: false },
      { input: "[0, 1, 2]", expected_output: "[0, 1, 2]", is_hidden: false },
    ]
  },

  1735: {
    title: "Add Two Polynomials Represented as Linked Lists",
    description: `A polynomial is represented using a linked list where each node has a coefficient (poly.coef) and power (poly.power).
Given the heads of two polynomial linked lists poly1 and poly2 sorted in strictly descending order of powers, add them together and return the head of the resulting polynomial linked list.
Terms with coefficient 0 should not be included in the result.`,
    constraints: `• 0 <= poly1.length, poly2.length <= 10^4
• -10^9 <= Node.coef <= 10^9, Node.coef != 0`,
    snippet_js: `function solve(poly1, poly2) {\n  // Merge step similar to merge two sorted lists by comparing powers\n  return poly1;\n}`,
    testCases: [
      { input: "[[1, 1]], [[1, 0]]", expected_output: "[[1, 1], [1, 0]]", is_hidden: false },
      { input: "[[2, 2], [4, 1]], [[3, 2], [-4, 1]]", expected_output: "[[5, 2]]", is_hidden: false },
    ]
  },

  1740: {
    title: "Merge In Between Linked Lists",
    description: `You are given two linked lists: list1 and list2 of sizes n and m respectively.

Remove list1's nodes from the ath node to the bth node, and put list2 in their place.

Build the result list and return its head.`,
    constraints: `• 3 <= list1.length <= 10^4
• 1 <= a <= b < list1.length - 1
• 1 <= list2.length <= 10^4`,
    snippet_js: `function solve(list1, a, b, list2) {\n  let curr = list1, prevA = null, afterB = null;\n  for (let i = 0; i <= b; i++) {\n    if (i === a - 1) prevA = curr;\n    curr = curr.next;\n  }\n  afterB = curr;\n  prevA.next = list2;\n  let tail2 = list2;\n  while (tail2.next) tail2 = tail2.next;\n  tail2.next = afterB;\n  return list1;\n}`,
    testCases: [
      { input: "[10, 1, 13, 6, 9, 5], 3, 4, [1000000, 1000001, 1000002]", expected_output: "[10, 1, 13, 1000000, 1000001, 1000002, 5]", is_hidden: false },
      { input: "[0, 1, 2, 3, 4, 5, 6], 2, 5, [1000000, 1000001]", expected_output: "[0, 1, 1000000, 1000001, 6]", is_hidden: false },
    ]
  },

  1966: {
    title: "Linked List in Binary Tree",
    description: `Given a binary tree root and a linked list with head as the first node. 

Return True if all the elements in the linked list starting from the head correspond to some downward path connected in the binary tree otherwise return False.

In this context downward path means a path that starts at some node and goes downwards.`,
    constraints: `• The number of nodes in the tree will be in the range [1, 2500].
• The number of nodes in the list will be in the range [1, 100].
• 1 <= Node.val <= 100`,
    snippet_js: `function solve(head, root) {\n  function check(h, r) {\n    if (!h) return true;\n    if (!r) return false;\n    if (h.val !== r.val) return false;\n    return check(h.next, r.left) || check(h.next, r.right);\n  }\n  if (!root) return false;\n  return check(head, root) || solve(head, root.left) || solve(head, root.right);\n}`,
    testCases: [
      { input: "[4, 2, 8], [1, 4, 4, null, 2, 2, null, 1, null, 6, 8, null, null, null, null, 1, 3]", expected_output: "true", is_hidden: false },
      { input: "[1, 4, 2, 6], [1, 4, 4, null, 2, 2, null, 1, null, 6, 8, null, null, null, null, 1, 3]", expected_output: "true", is_hidden: false },
    ]
  },

  2028: {
    title: "Print Immutable Linked List in Reverse",
    description: `You are given an immutable linked list, print out all values of each node in reverse with the help of the interface ImmutableListNode:
• ImmutableListNode.printValue(): print value of the current node.
• ImmutableListNode.getNext(): return the next node.

Solve using recursion or O(1) space.`,
    constraints: `• The length of the linked list is between [1, 1000].
• The value of each node in the linked list is between [-1000, 1000].`,
    snippet_js: `function solve(head) {\n  if (!head) return;\n  solve(head.getNext());\n  head.printValue();\n}`,
    testCases: [
      { input: "[1, 2, 3, 4]", expected_output: "[4, 3, 2, 1]", is_hidden: false },
      { input: "[0, -4, -1, 3, -5]", expected_output: "[-5, 3, -1, -4, 0]", is_hidden: false },
    ]
  },

  2521: {
    title: "Design Linked List",
    description: `Design your implementation of the linked list. You can choose to use a singly or doubly linked list.
A node in a singly linked list should have two attributes: val and next. val is the value of the current node, and next is a pointer/reference to the next node.

Implement the MyLinkedList class:
• MyLinkedList() Initializes the MyLinkedList object.
• int get(int index) Get the value of the indexth node in the linked list. If the index is invalid, return -1.
• void addAtHead(int val) Add a node of value val before the first element of the linked list.
• void addAtTail(int val) Append a node of value val as the last element of the linked list.
• void addAtIndex(int index, int val) Add a node of value val before the indexth node.
• void deleteAtIndex(int index) Delete the indexth node in the linked list, if the index is valid.`,
    constraints: `• 0 <= index, val <= 1000
• At most 2000 calls will be made to get, addAtHead, addAtTail, addAtIndex and deleteAtIndex.`,
    snippet_js: `class MyLinkedList {\n  constructor() {\n    this.list = [];\n  }\n  get(index) {\n    return index >= 0 && index < this.list.length ? this.list[index] : -1;\n  }\n  addAtHead(val) {\n    this.list.unshift(val);\n  }\n  addAtTail(val) {\n    this.list.push(val);\n  }\n  addAtIndex(index, val) {\n    if (index >= 0 && index <= this.list.length) this.list.splice(index, 0, val);\n  }\n  deleteAtIndex(index) {\n    if (index >= 0 && index < this.list.length) this.list.splice(index, 1);\n  }\n}`,
    testCases: [
      { input: "[\"MyLinkedList\", \"addAtHead\", \"addAtTail\", \"addAtIndex\", \"get\", \"deleteAtIndex\", \"get\"], [[], [1], [3], [1, 2], [1], [1], [1]]", expected_output: "[null, null, null, null, 2, null, 3]", is_hidden: false },
    ]
  },

  2530: {
    title: "Insert into a Sorted Circular Linked List",
    description: `Given a Circular Linked List node, which is sorted in non-descending order, write a function to insert a value insertVal into the list such that it remains a sorted circular list. The given node can be a reference to any single node in the list and may not necessarily be the smallest value in the circular list.

If there are multiple suitable places for insertion, you may choose any place to insert the new value. After the insertion, the circular list should remain sorted.

If the list is empty (i.e., the given node is null), you should create a new single circular list and return the reference to that single node. Otherwise, you should return the originally given node.`,
    constraints: `• The number of nodes in the list is in the range [0, 5 * 10^4].
• -10^6 <= Node.val, insertVal <= 10^6`,
    snippet_js: `function solve(head, insertVal) {\n  const newNode = { val: insertVal, next: null };\n  if (!head) { newNode.next = newNode; return newNode; }\n  let prev = head, curr = head.next;\n  let toInsert = false;\n  do {\n    if (prev.val <= insertVal && insertVal <= curr.val) toInsert = true;\n    else if (prev.val > curr.val && (insertVal >= prev.val || insertVal <= curr.val)) toInsert = true;\n    if (toInsert) {\n      prev.next = newNode;\n      newNode.next = curr;\n      return head;\n    }\n    prev = curr;\n    curr = curr.next;\n  } while (prev !== head);\n  prev.next = newNode;\n  newNode.next = curr;\n  return head;\n}`,
    testCases: [
      { input: "[3, 4, 1], 2", expected_output: "[3, 4, 1, 2]", is_hidden: false },
      { input: "[], 1", expected_output: "[1]", is_hidden: false },
    ]
  },

  2589: {
    title: "Flatten a Multilevel Doubly Linked List",
    description: `You are given a doubly linked list, which contains nodes that have a next pointer, a previous pointer, and an additional child pointer. This child pointer may or may not point to a separate doubly linked list, also containing these special nodes. These child lists may have one or more children of their own, and so on, to produce a multilevel data structure.

Given the head of the first level of the list, flatten the list so that all the nodes appear in a single-level, doubly linked list. Let curr be a node with a child list. The nodes in the child list should appear after curr and before curr.next in the flattened list.

Return the head of the flattened list. The nodes in the list must have all of their child pointers set to null.`,
    constraints: `• The number of Nodes will not exceed 1000.
• 1 <= Node.val <= 10^5`,
    snippet_js: `function solve(head) {\n  if (!head) return head;\n  const stack = [];\n  let curr = head;\n  while (curr) {\n    if (curr.child) {\n      if (curr.next) stack.push(curr.next);\n      curr.next = curr.child;\n      curr.child.prev = curr;\n      curr.child = null;\n    } else if (!curr.next && stack.length) {\n      const next = stack.pop();\n      curr.next = next;\n      next.prev = curr;\n    }\n    curr = curr.next;\n  }\n  return head;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5, 6, null, null, null, 7, 8, 9, 10, null, null, 11, 12]", expected_output: "[1, 2, 3, 7, 8, 11, 12, 9, 10, 4, 5, 6]", is_hidden: false },
    ]
  },

  2594: {
    title: "Convert Binary Search Tree to Sorted Doubly Linked List",
    description: `Convert a Binary Search Tree to a sorted Circular Doubly-Linked List in place.

Think of the left and right pointers as synonymous to the predecessor and successor pointers in a doubly-linked list. For a circular doubly linked list, the predecessor of the first element is the last element, and the successor of the last element is the first element.

We want to do the transformation in place. After the transformation, the left pointer of the tree node should point to its predecessor, and the right pointer should point to its successor. You should return the pointer to the smallest element of the linked list.`,
    constraints: `• The number of nodes in the tree is in the range [0, 2000].
• -1000 <= Node.val <= 1000`,
    snippet_js: `function solve(root) {\n  if (!root) return null;\n  let first = null, last = null;\n  function inorder(node) {\n    if (!node) return;\n    inorder(node.left);\n    if (last) {\n      last.right = node;\n      node.left = last;\n    } else {\n      first = node;\n    }\n    last = node;\n    inorder(node.right);\n  }\n  inorder(root);\n  last.right = first;\n  first.left = last;\n  return first;\n}`,
    testCases: [
      { input: "[4, 2, 5, 1, 3]", expected_output: "[1, 2, 3, 4, 5]", is_hidden: false },
    ]
  },

  2637: {
    title: "Split Linked List in Parts",
    description: `Given the head of a singly linked list and an integer k, split the linked list into k consecutive linked list parts.

The length of each part should be as equal as possible: no two parts should have a size differing by more than one. This may lead to some parts being null.

The parts should be in the order of occurrence in the input list, and parts occurring earlier should always have a size greater than or equal to parts occurring later.

Return an array of the k parts.`,
    constraints: `• The number of nodes in the list is in the range [0, 1000].
• 0 <= Node.val <= 1000
• 1 <= k <= 50`,
    snippet_js: `function solve(head, k) {\n  let len = 0, curr = head;\n  while (curr) { len++; curr = curr.next; }\n  const base = Math.floor(len / k), extra = len % k;\n  const res = [];\n  curr = head;\n  for (let i = 0; i < k; i++) {\n    const partHead = curr;\n    const partSize = base + (i < extra ? 1 : 0);\n    for (let j = 0; j < partSize - 1; j++) {\n      if (curr) curr = curr.next;\n    }\n    if (curr) {\n      const next = curr.next;\n      curr.next = null;\n      curr = next;\n    }\n    res.push(partHead);\n  }\n  return res;\n}`,
    testCases: [
      { input: "[1, 2, 3], 5", expected_output: "[[1], [2], [3], [], []]", is_hidden: false },
      { input: "[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3", expected_output: "[[1, 2, 3, 4], [5, 6, 7], [8, 9, 10]]", is_hidden: false },
    ]
  },

  2781: {
    title: "Swapping Nodes in a Linked List",
    description: `You are given the head of a linked list, and an integer k.

Return the head of the linked list after swapping the values of the kth node from the beginning and the kth node from the end (the list is 1-indexed).`,
    constraints: `• The number of nodes in the list is n.
• 1 <= k <= n <= 10^5
• 0 <= Node.val <= 100`,
    snippet_js: `function solve(head, k) {\n  let first = head, second = head, fast = head;\n  for (let i = 1; i < k; i++) fast = fast.next;\n  first = fast;\n  while (fast.next) {\n    fast = fast.next;\n    second = second.next;\n  }\n  const temp = first.val;\n  first.val = second.val;\n  second.val = temp;\n  return head;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5], 2", expected_output: "[1, 4, 3, 2, 5]", is_hidden: false },
      { input: "[7, 9, 6, 6, 7, 8, 3, 0, 9, 5], 5", expected_output: "[7, 9, 6, 6, 8, 7, 3, 0, 9, 5]", is_hidden: false },
    ]
  },

  2861: {
    title: "Add Two Numbers II",
    description: `You are given two non-empty linked lists representing two non-negative integers. The most significant digit comes first and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

You may assume the two numbers do not contain any leading zero, except the number 0 itself.`,
    constraints: `• The number of nodes in each linked list is in the range [1, 100].
• 0 <= Node.val <= 9
• It is guaranteed that the list represents a number that does not have leading zeros.`,
    snippet_js: `function solve(l1, l2) {\n  const s1 = [], s2 = [];\n  while (l1) { s1.push(l1.val); l1 = l1.next; }\n  while (l2) { s2.push(l2.val); l2 = l2.next; }\n  let carry = 0, head = null;\n  while (s1.length || s2.length || carry) {\n    const sum = (s1.pop() || 0) + (s2.pop() || 0) + carry;\n    carry = Math.floor(sum / 10);\n    const node = { val: sum % 10, next: head };\n    head = node;\n  }\n  return head;\n}`,
    testCases: [
      { input: "[7, 2, 4, 3], [5, 6, 4]", expected_output: "[7, 8, 0, 7]", is_hidden: false },
      { input: "[2, 4, 3], [5, 6, 4]", expected_output: "[8, 0, 7]", is_hidden: false },
      { input: "[0], [0]", expected_output: "[0]", is_hidden: true },
    ]
  },

  2939: {
    title: "Plus One Linked List",
    description: `Given a non-negative integer represented as a linked list of digits, plus one to the integer.

The digits are stored such that the most significant digit is at the head of the list.`,
    constraints: `• The number of nodes in the linked list is in the range [1, 100].
• 0 <= Node.val <= 9
• The number does not contain leading zeros except for the number 0 itself.`,
    snippet_js: `function solve(head) {\n  const dummy = { val: 0, next: head };\n  let notNine = dummy, curr = head;\n  while (curr) {\n    if (curr.val !== 9) notNine = curr;\n    curr = curr.next;\n  }\n  notNine.val++;\n  curr = notNine.next;\n  while (curr) {\n    curr.val = 0;\n    curr = curr.next;\n  }\n  return dummy.val !== 0 ? dummy : dummy.next;\n}`,
    testCases: [
      { input: "[1, 2, 3]", expected_output: "[1, 2, 4]", is_hidden: false },
      { input: "[9, 9, 9]", expected_output: "[1, 0, 0, 0]", is_hidden: false },
    ]
  },

  2940: {
    title: "Linked List Random Node",
    description: `Given a singly linked list, return a random node's value from the linked list. Each node must have the same probability of being chosen.

Implement the Solution class:
• Solution(ListNode head) Initializes the object with the head of the singly-linked list.
• int getRandom() Chooses a node randomly from the list and returns its value. All the nodes of the list should be equally likely to be chosen.`,
    constraints: `• The number of nodes in the linked list will be in the range [1, 10^4].
• -10^4 <= Node.val <= 10^4
• At most 10^4 calls will be made to getRandom.`,
    snippet_js: `class Solution {\n  constructor(head) {\n    this.vals = [];\n    let curr = head;\n    while (curr) { this.vals.push(curr.val); curr = curr.next; }\n  }\n  getRandom() {\n    return this.vals[Math.floor(Math.random() * this.vals.length)];\n  }\n}`,
    testCases: [
      { input: "[\"Solution\", \"getRandom\"], [[[1, 2, 3]], []]", expected_output: "[null, 1]", is_hidden: false },
    ]
  },

  2967: {
    title: "Odd Even Linked List",
    description: `Given the head of a singly linked list, group all the nodes with odd indices together followed by the nodes with even indices, and return the reordered list.

The first node is considered odd, and the second node is even, and so on.

Note that the relative order inside both the even and odd groups should remain as it was in the input.

You must solve the problem in O(1) extra space complexity and O(n) time complexity.`,
    constraints: `• The number of nodes in the linked list is in the range [0, 10^4].
• -10^6 <= Node.val <= 10^6`,
    snippet_js: `function solve(head) {\n  if (!head) return null;\n  let odd = head, even = head.next, evenHead = even;\n  while (even && even.next) {\n    odd.next = even.next;\n    odd = odd.next;\n    even.next = odd.next;\n    even = even.next;\n  }\n  odd.next = evenHead;\n  return head;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5]", expected_output: "[1, 3, 5, 2, 4]", is_hidden: false },
      { input: "[2, 1, 3, 5, 6, 4, 7]", expected_output: "[2, 3, 6, 7, 1, 5, 4]", is_hidden: false },
    ]
  },

  3055: {
    title: "Delete Node in a Linked List",
    description: `There is a singly-linked list head and we want to delete a node node in it.

You are given the node to be deleted node. You will not be given access to the first node of head.

All the values of the linked list are unique, and it is guaranteed that the given node node is not the last node in the linked list.

Delete the given node. Note that by deleting the node, we do not mean removing it from memory. We mean:
• The value of the given node should not exist in the linked list.
• The number of nodes in the linked list should decrease by one.
• All the values before node should be in the same order.
• All the values after node should be in the same order.`,
    constraints: `• The number of the nodes in the given list is in the range [2, 1000].
• -1000 <= Node.val <= 1000
• The value of each node in the list is unique.
• The node to be deleted is in the list and is not a tail node.`,
    snippet_js: `function solve(node) {\n  node.val = node.next.val;\n  node.next = node.next.next;\n}`,
    testCases: [
      { input: "[4, 5, 1, 9], 5", expected_output: "[4, 1, 9]", is_hidden: false },
      { input: "[4, 5, 1, 9], 1", expected_output: "[4, 5, 9]", is_hidden: false },
    ]
  },

  3123: {
    title: "Insertion Sort List",
    description: `Given the head of a singly linked list, sort the list using insertion sort, and return the sorted list's head.

The steps of the insertion sort algorithm:
1. Insertion sort iterates, consuming one input element each repetition and growing a sorted output list.
2. At each iteration, insertion sort removes one element from the input data, finds the location it belongs within the sorted list and inserts it there.
3. It repeats until no input elements remain.`,
    constraints: `• The number of nodes in the list is in the range [1, 5000].
• -5000 <= Node.val <= 5000`,
    snippet_js: `function solve(head) {\n  const dummy = { val: 0, next: null };\n  let curr = head;\n  while (curr) {\n    let prev = dummy;\n    while (prev.next && prev.next.val < curr.val) prev = prev.next;\n    const next = curr.next;\n    curr.next = prev.next;\n    prev.next = curr;\n    curr = next;\n  }\n  return dummy.next;\n}`,
    testCases: [
      { input: "[4, 2, 1, 3]", expected_output: "[1, 2, 3, 4]", is_hidden: false },
      { input: "[-1, 5, 3, 4, 0]", expected_output: "[-1, 0, 3, 4, 5]", is_hidden: false },
    ]
  },

  3130: {
    title: "Reorder List",
    description: `You are given the head of a singly linked-list. The list can be represented as:
L0 → L1 → … → Ln - 1 → Ln

Reorder the list to be on the following form:
L0 → Ln → L1 → Ln - 1 → L2 → Ln - 2 → …

You may not modify the values in the list's nodes. Only nodes themselves may be changed.`,
    constraints: `• The number of nodes in the list is in the range [1, 5 * 10^4].
• 1 <= Node.val <= 1000`,
    snippet_js: `function solve(head) {\n  if (!head || !head.next) return head;\n  let slow = head, fast = head;\n  while (fast.next && fast.next.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  let prev = null, curr = slow.next;\n  slow.next = null;\n  while (curr) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  let first = head, second = prev;\n  while (second) {\n    const t1 = first.next, t2 = second.next;\n    first.next = second;\n    second.next = t1;\n    first = t1;\n    second = t2;\n  }\n  return head;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4]", expected_output: "[1, 4, 2, 3]", is_hidden: false },
      { input: "[1, 2, 3, 4, 5]", expected_output: "[1, 5, 2, 4, 3]", is_hidden: false },
    ]
  },

  3135: {
    title: "Sort List",
    description: `Given the head of a linked list, return the list after sorting it in ascending order.
Can you sort the linked list in O(n logn) time and O(1) memory (i.e. constant space)?`,
    constraints: `• The number of nodes in the list is in the range [0, 5 * 10^4].
• -10^5 <= Node.val <= 10^5`,
    snippet_js: `function solve(head) {\n  if (!head || !head.next) return head;\n  let slow = head, fast = head.next;\n  while (fast && fast.next) {\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  const mid = slow.next;\n  slow.next = null;\n  const left = solve(head), right = solve(mid);\n  const dummy = { val: 0, next: null };\n  let tail = dummy, l = left, r = right;\n  while (l && r) {\n    if (l.val <= r.val) { tail.next = l; l = l.next; }\n    else { tail.next = r; r = r.next; }\n    tail = tail.next;\n  }\n  tail.next = l || r;\n  return dummy.next;\n}`,
    testCases: [
      { input: "[4, 2, 1, 3]", expected_output: "[1, 2, 3, 4]", is_hidden: false },
      { input: "[-1, 5, 3, 4, 0]", expected_output: "[-1, 0, 3, 4, 5]", is_hidden: false },
      { input: "[]", expected_output: "[]", is_hidden: true },
    ]
  },

  3152: {
    title: "Populating Next Right Pointers in Each Node",
    description: `You are given a perfect binary tree where all leaves are on the same level, and every parent has two children. 
Populate each next pointer to point to its next right node. If there is no next right node, the next pointer should be set to NULL.

Initially, all next pointers are set to NULL.`,
    constraints: `• The number of nodes in the tree is in the range [0, 2^12 - 1].
• -1000 <= Node.val <= 1000`,
    snippet_js: `function solve(root) {\n  if (!root) return null;\n  let leftmost = root;\n  while (leftmost.left) {\n    let head = leftmost;\n    while (head) {\n      head.left.next = head.right;\n      if (head.next) head.right.next = head.next.left;\n      head = head.next;\n    }\n    leftmost = leftmost.left;\n  }\n  return root;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5, 6, 7]", expected_output: "[1, #, 2, 3, #, 4, 5, 6, 7, #]", is_hidden: false },
    ]
  },

  3153: {
    title: "Flatten Binary Tree to Linked List",
    description: `Given the root of a binary tree, flatten the tree into a "linked list":
• The "linked list" should use the same TreeNode class where the right child pointer points to the next node in the list and the left child pointer is always null.
• The "linked list" should be in the same order as a pre-order traversal of the binary tree.`,
    constraints: `• The number of nodes in the tree is in the range [0, 2000].
• -100 <= Node.val <= 100`,
    snippet_js: `function solve(root) {\n  let curr = root;\n  while (curr) {\n    if (curr.left) {\n      let runner = curr.left;\n      while (runner.right) runner = runner.right;\n      runner.right = curr.right;\n      curr.right = curr.left;\n      curr.left = null;\n    }\n    curr = curr.right;\n  }\n  return root;\n}`,
    testCases: [
      { input: "[1, 2, 5, 3, 4, null, 6]", expected_output: "[1, null, 2, null, 3, null, 4, null, 5, null, 6]", is_hidden: false },
      { input: "[]", expected_output: "[]", is_hidden: false },
    ]
  },

  3157: {
    title: "Convert Sorted List to Binary Search Tree",
    description: `Given the head of a singly linked list where elements are sorted in ascending order, convert it to a height-balanced binary search tree.`,
    constraints: `• The number of nodes in head is in the range [0, 2 * 10^4].
• -10^5 <= Node.val <= 10^5`,
    snippet_js: `function solve(head) {\n  if (!head) return null;\n  if (!head.next) return { val: head.val, left: null, right: null };\n  let slow = head, fast = head, prev = null;\n  while (fast && fast.next) {\n    prev = slow;\n    slow = slow.next;\n    fast = fast.next.next;\n  }\n  prev.next = null;\n  const root = { val: slow.val, left: solve(head), right: solve(slow.next) };\n  return root;\n}`,
    testCases: [
      { input: "[-10, -3, 0, 5, 9]", expected_output: "[0, -3, 9, -10, null, 5]", is_hidden: false },
      { input: "[]", expected_output: "[]", is_hidden: false },
    ]
  },

  3169: {
    title: "Reverse Linked List II",
    description: `Given the head of a singly linked list and two integers left and right where left <= right, reverse the nodes of the list from position left to position right, and return the reversed list.`,
    constraints: `• The number of nodes in the list is n.
• 1 <= n <= 500
• -500 <= Node.val <= 500
• 1 <= left <= right <= n`,
    snippet_js: `function solve(head, left, right) {\n  if (!head || left === right) return head;\n  const dummy = { val: 0, next: head };\n  let prev = dummy;\n  for (let i = 1; i < left; i++) prev = prev.next;\n  let curr = prev.next;\n  for (let i = 0; i < right - left; i++) {\n    const temp = curr.next;\n    curr.next = temp.next;\n    temp.next = prev.next;\n    prev.next = temp;\n  }\n  return dummy.next;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5], 2, 4", expected_output: "[1, 4, 3, 2, 5]", is_hidden: false },
      { input: "[5], 1, 1", expected_output: "[5]", is_hidden: false },
    ]
  },

  3177: {
    title: "Partition List",
    description: `Given the head of a linked list and a value x, partition it such that all nodes less than x come before nodes greater than or equal to x.

You should preserve the original relative order of the nodes in each of the two partitions.`,
    constraints: `• The number of nodes in the list is in the range [0, 200].
• -100 <= Node.val <= 100
• -200 <= x <= 200`,
    snippet_js: `function solve(head, x) {\n  const beforeHead = { val: 0, next: null };\n  const afterHead = { val: 0, next: null };\n  let before = beforeHead, after = afterHead, curr = head;\n  while (curr) {\n    if (curr.val < x) { before.next = curr; before = before.next; }\n    else { after.next = curr; after = after.next; }\n    curr = curr.next;\n  }\n  after.next = null;\n  before.next = afterHead.next;\n  return beforeHead.next;\n}`,
    testCases: [
      { input: "[1, 4, 3, 2, 5, 2], 3", expected_output: "[1, 2, 2, 4, 3, 5]", is_hidden: false },
      { input: "[2, 1], 2", expected_output: "[1, 2]", is_hidden: false },
    ]
  },

  3178: {
    title: "Populating Next Right Pointers in Each Node II",
    description: `Given a binary tree where nodes may have arbitrary numbers of children (not necessarily a perfect binary tree).
Populate each next pointer to point to its next right node. If there is no next right node, the next pointer should be set to NULL.
Initially, all next pointers are set to NULL.`,
    constraints: `• The number of nodes in the tree is in the range [0, 6000].
• -100 <= Node.val <= 100`,
    snippet_js: `function solve(root) {\n  if (!root) return null;\n  let curr = root;\n  while (curr) {\n    const dummy = { val: 0, next: null };\n    let tail = dummy;\n    while (curr) {\n      if (curr.left) { tail.next = curr.left; tail = tail.next; }\n      if (curr.right) { tail.next = curr.right; tail = tail.next; }\n      curr = curr.next;\n    }\n    curr = dummy.next;\n  }\n  return root;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5, null, 7]", expected_output: "[1, #, 2, 3, #, 4, 5, 7, #]", is_hidden: false },
    ]
  },

  3195: {
    title: "Remove Duplicates from Sorted List II",
    description: `Given the head of a sorted linked list, delete all nodes that have duplicate numbers, leaving only distinct numbers from the original list. Return the linked list sorted as well.`,
    constraints: `• The number of nodes in the list is in the range [0, 300].
• -100 <= Node.val <= 100
• The list is guaranteed to be sorted in ascending order.`,
    snippet_js: `function solve(head) {\n  const dummy = { val: 0, next: head };\n  let prev = dummy, curr = head;\n  while (curr) {\n    while (curr.next && curr.val === curr.next.val) curr = curr.next;\n    if (prev.next === curr) prev = prev.next;\n    else prev.next = curr.next;\n    curr = curr.next;\n  }\n  return dummy.next;\n}`,
    testCases: [
      { input: "[1, 2, 3, 3, 4, 4, 5]", expected_output: "[1, 2, 5]", is_hidden: false },
      { input: "[1, 1, 1, 2, 3]", expected_output: "[2, 3]", is_hidden: false },
    ]
  },

  3205: {
    title: "Rotate List",
    description: `Given the head of a linked list, rotate the list to the right by k places.`,
    constraints: `• The number of nodes in the list is in the range [0, 500].
• -100 <= Node.val <= 100
• 0 <= k <= 2 * 10^9`,
    snippet_js: `function solve(head, k) {\n  if (!head || !head.next || k === 0) return head;\n  let len = 1, tail = head;\n  while (tail.next) { len++; tail = tail.next; }\n  k = k % len;\n  if (k === 0) return head;\n  let curr = head;\n  for (let i = 0; i < len - k - 1; i++) curr = curr.next;\n  const newHead = curr.next;\n  curr.next = null;\n  tail.next = head;\n  return newHead;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5], 2", expected_output: "[4, 5, 1, 2, 3]", is_hidden: false },
      { input: "[0, 1, 2], 4", expected_output: "[2, 0, 1]", is_hidden: false },
    ]
  },

  3235: {
    title: "Swap Nodes in Pairs",
    description: `Given a linked list, swap every two adjacent nodes and return its head. You must solve the problem without modifying the values in the list's nodes (i.e., only nodes themselves may be changed.)`,
    constraints: `• The number of nodes in the list is in the range [0, 100].
• 0 <= Node.val <= 100`,
    snippet_js: `function solve(head) {\n  const dummy = { val: 0, next: head };\n  let prev = dummy;\n  while (prev.next && prev.next.next) {\n    const first = prev.next, second = prev.next.next;\n    first.next = second.next;\n    second.next = first;\n    prev.next = second;\n    prev = first;\n  }\n  return dummy.next;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4]", expected_output: "[2, 1, 4, 3]", is_hidden: false },
      { input: "[]", expected_output: "[]", is_hidden: false },
      { input: "[1]", expected_output: "[1]", is_hidden: true },
    ]
  },

  3239: {
    title: "Remove Nth Node From End of List",
    description: `Given the head of a linked list, remove the nth node from the end of the list and return its head.`,
    constraints: `• The number of nodes in the list is sz.
• 1 <= sz <= 30
• 0 <= Node.val <= 100
• 1 <= n <= sz`,
    snippet_js: `function solve(head, n) {\n  const dummy = { val: 0, next: head };\n  let fast = dummy, slow = dummy;\n  for (let i = 0; i <= n; i++) fast = fast.next;\n  while (fast) {\n    fast = fast.next;\n    slow = slow.next;\n  }\n  slow.next = slow.next.next;\n  return dummy.next;\n}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5], 2", expected_output: "[1, 2, 3, 5]", is_hidden: false },
      { input: "[1], 1", expected_output: "[]", is_hidden: false },
      { input: "[1, 2], 1", expected_output: "[1]", is_hidden: true },
    ]
  },

  3256: {
    title: "Add Two Numbers",
    description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

You may assume the two numbers do not contain any leading zero, except the number 0 itself.`,
    constraints: `• The number of nodes in each linked list is in the range [1, 100].
• 0 <= Node.val <= 9
• It is guaranteed that the list represents a number that does not have leading zeros.`,
    snippet_js: `function solve(l1, l2) {\n  const dummy = { val: 0, next: null };\n  let tail = dummy, carry = 0;\n  while (l1 || l2 || carry) {\n    const sum = (l1 ? l1.val : 0) + (l2 ? l2.val : 0) + carry;\n    carry = Math.floor(sum / 10);\n    tail.next = { val: sum % 10, next: null };\n    tail = tail.next;\n    if (l1) l1 = l1.next;\n    if (l2) l2 = l2.next;\n  }\n  return dummy.next;\n}`,
    testCases: [
      { input: "[2, 4, 3], [5, 6, 4]", expected_output: "[7, 0, 8]", is_hidden: false },
      { input: "[0], [0]", expected_output: "[0]", is_hidden: false },
      { input: "[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]", expected_output: "[8, 9, 9, 9, 0, 0, 0, 1]", is_hidden: true },
    ]
  }
};

async function updateRoadmapQuestions() {
  console.log('🚀 Updating all 36 Linked List Roadmap questions with rich descriptions...');
  let updatedCount = 0;

  for (const [id, data] of Object.entries(LINKED_LIST_QUESTIONS)) {
    const q = await Question.findByPk(id);
    if (q) {
      q.title = data.title;
      q.description = data.description;
      q.constraints = data.constraints || null;
      q.hints = data.hints || null;
      q.solution_explanation = data.solution_explanation || null;
      if (data.snippet_js) q.snippet_js = data.snippet_js;
      await q.save();

      if (data.testCases && data.testCases.length > 0) {
        // Delete old single dummy test case and insert real ones
        await QuestionTestCase.destroy({ where: { question_id: id } });
        for (const tc of data.testCases) {
          await QuestionTestCase.create({
            question_id: id,
            input: tc.input,
            expected_output: tc.expected_output,
            is_hidden: tc.is_hidden || false,
          });
        }
      }
      updatedCount++;
      console.log(`  ✓ Updated #${id}: ${data.title}`);
    }
  }

  // Also clean up any other questions across the DB that still contain "LeetCode Link: ..."
  console.log('🧹 Cleaning any remaining "LeetCode Link:" from other database questions...');
  const allQs = await Question.findAll();
  let cleanedCount = 0;
  for (const q of allQs) {
    if (q.description && q.description.includes('LeetCode Link:')) {
      // Clean out the LeetCode link line
      let cleaned = q.description
        .replace(/LeetCode Link:\s*https?:\/\/[^\s]+/gi, '')
        .trim();
      
      // If it starts with "Problem: ...", reformat into a clean professional prompt
      if (cleaned.startsWith('Problem:')) {
        const titleLine = q.title;
        cleaned = `Given a problem statement on "${titleLine}": Implement an optimal algorithmic solution for ${titleLine.toLowerCase()}.\n\nEnsure your solution handles edge cases and runs within expected time and space complexity.`;
      }
      q.description = cleaned;
      await q.save();
      cleanedCount++;
    }
  }

  console.log(`🎉 Successfully updated ${updatedCount} roadmap questions and cleaned ${cleanedCount} general questions!`);
  process.exit(0);
}

updateRoadmapQuestions().catch(err => {
  console.error('Error updating roadmap questions:', err);
  process.exit(1);
});
