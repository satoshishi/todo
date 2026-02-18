const { ref } = window.Vue;

export default {
  name: 'FilterModal',

  props: {
    filter: { type: Object, required: true },
    tags:   { type: Array,  default: () => [] },
  },

  emits: ['close', 'apply'],

  setup(props, { emit }) {
    // ローカルコピーで編集
    const local = ref({
      priorityMin: props.filter.priorityMin,
      priorityMax: props.filter.priorityMax,
      tags:        [...props.filter.tags],
      dueFrom:     props.filter.dueFrom,
      dueTo:       props.filter.dueTo,
    });

    function toggleTag(tag) {
      const idx = local.value.tags.indexOf(tag);
      if (idx === -1) local.value.tags.push(tag);
      else local.value.tags.splice(idx, 1);
    }

    function apply() {
      // 範囲チェック
      let min = Math.min(local.value.priorityMin, local.value.priorityMax);
      let max = Math.max(local.value.priorityMin, local.value.priorityMax);
      emit('apply', {
        ...local.value,
        priorityMin: min,
        priorityMax: max,
      });
    }

    function reset() {
      emit('apply', {
        priorityMin: 0,
        priorityMax: 100,
        tags: [],
        dueFrom: null,
        dueTo: null,
      });
    }

    return { local, toggleTag, apply, reset };
  },

  template: `
    <div class="modal-sheet">
      <div class="modal-handle"></div>

      <div class="modal-header">
        <span class="modal-header__title">フィルター</span>
        <button class="modal-header__close" @click="$emit('close')">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="modal-body">

        <!-- Priority range -->
        <div class="form-group">
          <label class="form-label">優先度</label>
          <div class="filter-range-row">
            <input class="form-input" type="number" min="0" max="100"
              v-model.number="local.priorityMin" placeholder="0">
            <span class="filter-range-sep">〜</span>
            <input class="form-input" type="number" min="0" max="100"
              v-model.number="local.priorityMax" placeholder="100">
          </div>
        </div>

        <!-- Tags -->
        <div class="form-group" v-if="tags.length > 0">
          <label class="form-label">タグ（複数選択可）</label>
          <div class="tag-chips-grid">
            <button
              v-for="tag in tags"
              :key="tag"
              class="tag-toggle-chip"
              :class="{ 'tag-toggle-chip--active': local.tags.includes(tag) }"
              type="button"
              @click="toggleTag(tag)"
            >{{ tag }}</button>
          </div>
        </div>

        <!-- Due date range -->
        <div class="form-group">
          <label class="form-label">期限 (From)</label>
          <input class="form-input" type="date" v-model="local.dueFrom">
        </div>
        <div class="form-group">
          <label class="form-label">期限 (To)</label>
          <input class="form-input" type="date" v-model="local.dueTo">
        </div>

      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" @click="reset">リセット</button>
        <button class="btn btn-primary" @click="apply">適用</button>
      </div>
    </div>
  `,
};
