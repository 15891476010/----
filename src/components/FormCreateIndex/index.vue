<template>
  <FormCreate
    :rule="rule"
    :option="options"
    :modeValue="modeValue"
    @submit="handleSubmit"
  ></FormCreate>
</template>

<script setup lang="ts">
import FormCreate from "@form-create/element-ui";

const emit = defineEmits(["submit"]);

const props = defineProps({
  rule: {
    type: Object,
    default: () => ({}),
  },
  options: {
    type: Object,
    default: () => ({}),
  },
  modeValue: {
    type: Object,
    default: () => ({}),
  },
});

const { rule, options, modeValue } = toRefs(props);

const handleSubmit = (data: any) => {
  emit("submit", data, rule.value);
};
</script>
