<template>
  <ElDialog v-model="isShow" fullscreen :title="title" align-center>
    <div>
      <fc-designer
        ref="designer"
        v-model:api="fApi"
        :height="height"
        :config="config"
        @save="handleSave"
      />
    </div>
  </ElDialog>
</template>
<script setup lang="ts">
import { FcUploadImageRule } from "./components/FcUploadImage/index";
defineOptions({
  name: "FormConfigEdit",
  inheritAttrs: false,
});

const props = defineProps({
  title: {
    type: String,
    default: "表单创建",
  },
});
const fApi = ref({});
const emit = defineEmits(["save"]);
const { title } = toRefs(props);
const isShow = ref(false);
const designer = ref<any>(null);
const height = ref("95vh");
const config = ref({
  appendConfigData: ["formCreatePicture"],
  showSaveBtn: true,
  fieldReadonly: false,
  showControl: true,
  showJsonPreview: true,
});

function handleSave(data: any) {
  emit("save", JSON.stringify(data));
}

function show(data: any) {
  isShow.value = true;
  // 使用nextTick等待组件挂载完成
  nextTick(() => {
    // 添加检查确保designer已经加载
    if (designer.value) {
      designer.value.addComponent(FcUploadImageRule);
      designer.value.setOptions(data.options);
      designer.value.setRule(data.rule);
    } else {
      // 如果组件仍未加载，可以使用setTimeout再次尝试
      setTimeout(() => {
        if (designer.value) {
          designer.value.addComponent([
            //扩展组件
          ]);
          designer.value.setOptions(data.options);
          designer.value.setRule(data.rule);
        } else {
          console.error("设计器组件未能正确加载");
        }
      }, 100); // 100ms后再次尝试
    }
  });
}

function close() {
  designer.value?.clearDragRule();
  isShow.value = false;
}

defineExpose({
  show,
  close,
});
</script>

<style scoped></style>
