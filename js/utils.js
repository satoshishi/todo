// ===== ID 生成 =====
export function generateId() {
  return 't_' + Date.now() + '_' + Math.random().toString(16).slice(2, 6);
}

// ===== ステータス =====
export function nextStatus(current) {
  if (current === 'todo') return 'ongoing';
  if (current === 'ongoing') return 'done';
  return 'todo';
}

export function prevStatus(current) {
  if (current === 'done') return 'ongoing';
  if (current === 'ongoing') return 'todo';
  return 'done';
}

export const STATUS_LABELS = {
  todo:    'ToDo',
  ongoing: 'OnGoing',
  done:    'Done',
};

// ===== 優先度 =====
export function priorityColor(value) {
  if (value >= 67) return 'var(--color-priority-high)';
  if (value >= 34) return 'var(--color-priority-mid)';
  return 'var(--color-priority-low)';
}

export function priorityLabel(value) {
  if (value >= 67) return 'High';
  if (value >= 34) return 'Mid';
  return 'Low';
}

// ===== 期限 =====
export function isOverdue(dueAt) {
  if (!dueAt) return false;
  return new Date(dueAt).getTime() < Date.now();
}

export function formatDueDate(dueAt) {
  if (!dueAt) return null;
  const d = new Date(dueAt);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (isToday) return `今日 ${hh}:${mm}`;

  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${month}/${day} ${hh}:${mm}`;
}

// ===== ソート =====
/**
 * @param {Array} tasks
 * @param {{ field: string, direction: 'asc'|'desc' }} sortState
 */
export function sortTasks(tasks, sortState) {
  const { field, direction } = sortState;
  const sign = direction === 'desc' ? -1 : 1;

  return [...tasks].sort((a, b) => {
    if (field === 'priority') {
      return sign * (b.priority - a.priority);
    }
    if (field === 'dueAt') {
      // null は最後尾
      if (!a.dueAt && !b.dueAt) return 0;
      if (!a.dueAt) return 1;
      if (!b.dueAt) return -1;
      return sign * (new Date(a.dueAt) - new Date(b.dueAt));
    }
    if (field === 'createdAt') {
      return sign * (new Date(b.createdAt) - new Date(a.createdAt));
    }
    if (field === 'title') {
      return sign * a.title.localeCompare(b.title, 'ja');
    }
    return 0;
  });
}

// ===== フィルター =====
/**
 * @param {Array} tasks
 * @param {{ priorityMin: number, priorityMax: number, tags: string[], dueFrom: string|null, dueTo: string|null }} filter
 */
export function filterTasks(tasks, filter) {
  return tasks.filter(task => {
    // 優先度
    if (task.priority < filter.priorityMin || task.priority > filter.priorityMax) return false;

    // タグ（指定があれば、1つ以上マッチ）
    if (filter.tags.length > 0) {
      const hasTag = filter.tags.some(tag => task.tags.includes(tag));
      if (!hasTag) return false;
    }

    // 期限 from
    if (filter.dueFrom) {
      if (!task.dueAt) return false;
      if (new Date(task.dueAt) < new Date(filter.dueFrom)) return false;
    }

    // 期限 to
    if (filter.dueTo) {
      if (!task.dueAt) return false;
      if (new Date(task.dueAt) > new Date(filter.dueTo + 'T23:59:59')) return false;
    }

    return true;
  });
}

/**
 * フィルターがデフォルト値か判定
 */
export function isFilterActive(filter) {
  return (
    filter.priorityMin !== 0 ||
    filter.priorityMax !== 100 ||
    filter.tags.length > 0 ||
    filter.dueFrom !== null ||
    filter.dueTo !== null
  );
}
