import TaskCard from './TaskCard.js';
import { STATUS_LABELS } from '../utils.js';

export default {
  name: 'KanbanColumn',
  components: { TaskCard },

  props: {
    status: { type: String, required: true }, // 'todo' | 'ongoing' | 'done'
    tasks:  { type: Array,  default: () => [] },
  },

  emits: ['select-task', 'add-task', 'status-change', 'delete-task'],

  computed: {
    label() { return STATUS_LABELS[this.status]; },
  },

  methods: {
    onAdd() { this.$emit('add-task', this.status); },
  },

  template: `
    <div class="kanban-column" :class="'kanban-column--' + status">
      <!-- Column header -->
      <div class="column-header">
        <div class="column-header__left">
          <span class="column-header__dot"></span>
          <span class="column-header__title">{{ label }}</span>
          <span class="column-header__count">{{ tasks.length }}</span>
        </div>
      </div>

      <!-- Task list -->
      <div class="column-body">
        <template v-if="tasks.length > 0">
          <TaskCard
            v-for="task in tasks"
            :key="task.id"
            :task="task"
            @select="$emit('select-task', task)"
            @status-change="(id, patch) => $emit('status-change', id, patch)"
            @delete="id => $emit('delete-task', id)"
          />
        </template>

        <div v-else class="column-empty">
          <div class="column-empty__icon">
            <template v-if="status === 'todo'">📋</template>
            <template v-else-if="status === 'ongoing'">⚡</template>
            <template v-else>✅</template>
          </div>
          <div class="column-empty__text">タスクなし</div>
        </div>
      </div>

      <!-- Add button -->
      <button class="column-add-btn" @click="onAdd">
        <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        追加
      </button>
    </div>
  `,
};
