import { priorityColor, nextStatus, formatDueDate, isOverdue } from '../utils.js';

const { ref } = Vue;

export default {
  name: 'TaskCard',

  props: {
    task: { type: Object, required: true },
  },

  emits: ['select', 'status-change', 'delete'],

  setup(props, { emit }) {
    const confirmingDelete = ref(false);
    let confirmTimer = null;

    function onDeleteTap(e) {
      e.stopPropagation();
      if (props.task.locked) return;

      if (!confirmingDelete.value) {
        confirmingDelete.value = true;
        confirmTimer = setTimeout(() => {
          confirmingDelete.value = false;
        }, 2000);
      } else {
        clearTimeout(confirmTimer);
        confirmingDelete.value = false;
        emit('delete', props.task.id);
      }
    }

    function onStatusTap(e) {
      e.stopPropagation();
      const next = nextStatus(props.task.status);
      emit('status-change', props.task.id, { status: next });
    }

    return { confirmingDelete, onDeleteTap, onStatusTap };
  },

  computed: {
    priorityBarStyle() {
      return { background: priorityColor(this.task.priority) };
    },
    visibleTags() {
      return this.task.tags.slice(0, 3);
    },
    extraTagCount() {
      return Math.max(0, this.task.tags.length - 3);
    },
    dueLabel() {
      return formatDueDate(this.task.dueAt);
    },
    overdue() {
      return isOverdue(this.task.dueAt);
    },
    statusIcon() {
      if (this.task.status === 'done') {
        // done → todo（巻き戻し）
        return `<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/>`;
      }
      // todo → ongoing, ongoing → done（進める）
      return `<polyline points="9 18 15 12 9 6"/>`;
    },
  },

  template: `
    <div class="task-card" @click="$emit('select', task)">
      <!-- Priority color bar -->
      <div class="task-card__priority-bar" :style="priorityBarStyle"></div>

      <!-- Body -->
      <div class="task-card__body">
        <div class="task-card__top">
          <span class="task-card__title">{{ task.title }}</span>
          <span v-if="task.locked" class="task-card__lock-icon">
            <svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
        </div>

        <!-- Tags -->
        <div v-if="task.tags.length > 0" class="task-card__tags">
          <span v-for="tag in visibleTags" :key="tag" class="tag-chip">{{ tag }}</span>
          <span v-if="extraTagCount > 0" class="tag-chip tag-chip--more">+{{ extraTagCount }}</span>
        </div>

        <!-- Due date -->
        <div v-if="dueLabel" class="task-card__due" :class="{ 'task-card__due--overdue': overdue }">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          {{ dueLabel }}
        </div>
      </div>

      <!-- Footer actions -->
      <div class="task-card__footer">
        <!-- Delete button (hidden when locked) -->
        <button
          v-if="!task.locked"
          class="card-action-btn"
          :class="confirmingDelete ? 'card-action-btn--delete-confirm' : 'card-action-btn--delete'"
          @click="onDeleteTap"
          :title="confirmingDelete ? 'もう一度タップで削除' : '削除'"
        >
          <svg v-if="!confirmingDelete" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          <svg v-else viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </button>

        <!-- Status advance button -->
        <button class="card-action-btn card-action-btn--status" @click="onStatusTap" title="ステータス変更">
          <svg viewBox="0 0 24 24" v-html="statusIcon"></svg>
        </button>
      </div>
    </div>
  `,
};
