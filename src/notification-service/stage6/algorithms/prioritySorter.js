/**
 * Sorts notifications according to priority rules:
 * 1. Placement (highest)
 * 2. Result (second)
 * 3. Event (third)
 * 4. Others (lowest)
 *
 * Secondary sort: createdAt descending (latest first).
 *
 * Complexity Analysis:
 * - Time Complexity: O(N log N) where N is the number of student notifications.
 * - Space Complexity: O(N) to store the copy of the sorted results list.
 *
 * @param {Array} notifications - Array of notification objects.
 * @param {number} limit - Maximum notifications to return.
 * @returns {Array} Sorted and truncated notifications.
 */
export function getPriorityInbox(notifications, limit) {
  if (!Array.isArray(notifications)) return [];

  const priorityMap = {
    'placement': 1,
    'result': 2,
    'event': 3
  };

  const getPriorityScore = (type) => {
    const normalized = (type || '').toLowerCase();
    return priorityMap[normalized] !== undefined ? priorityMap[normalized] : 4;
  };

  const sorted = [...notifications].sort((a, b) => {
    const scoreA = getPriorityScore(a.type);
    const scoreB = getPriorityScore(b.type);

    if (scoreA !== scoreB) {
      return scoreA - scoreB;
    }

    // Secondary sort: timestamp descending (latest first)
    const timeA = new Date(a.createdAt || 0).getTime();
    const timeB = new Date(b.createdAt || 0).getTime();
    return timeB - timeA;
  });

  if (limit && limit > 0) {
    return sorted.slice(0, limit);
  }
  return sorted;
}
