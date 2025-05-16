<template>
  <div class="layout">
    <!-- 菜单 -->
    <ElMenu
      :default-active="activeIndex"
      class="el-menu-demo"
      mode="horizontal"
      @select="handleSelect"
    >
      <ElMenuItem v-for="(item, index) in menuList" :key="index" :index="item.id.toString()">
        {{ item.name }}
      </ElMenuItem>
    </ElMenu>
    <ElMenu
      :default-active="activeItemIndex"
      class="el-menu-demo"
      mode="horizontal"
      @select="handleSelectItem"
    >
      <ElMenuItem v-for="(item, index) in menuItemList" :key="index" :index="item.id.toString()">
        {{ item.name }}
      </ElMenuItem>
    </ElMenu>

    <FormCreateIndex
      :rule="rules"
      :options="options"
      :modelValue="modelValue"
      @submit="handleSubmit"
    ></FormCreateIndex>
  </div>
</template>

<script setup lang="ts">
import FormCreateIndex from "@/components/FormCreateIndex/index.vue";
import CategoryAPI, { CategoryPageQuery } from "@/api/system/category.api";
import { CategoryTypeEnum } from "@/enums";
import SysFormTempAPI from "@/api/system/sys-form-temp";
import formCreate from "@form-create/element-ui";
import ConfigAPI from "@/api/system/config.api";

defineOptions({
  name: "ConfigIndex",
  inheritAttrs: false,
});

const rules = ref([]);
const options = ref([]);
const modelValue = ref({});

const activeIndex = ref("1");
const menuList = ref([]);
const activeItemIndex = ref("1");
const menuItemList = ref([]);

// 查询参数
const queryParams = reactive<CategoryPageQuery>({
  name: "",
  status: true,
  type: CategoryTypeEnum.Configuration,
});
// 获取分类树
const handleQuery = async () => {
  try {
    const res = await CategoryAPI.getTree(queryParams);
    activeIndex.value = res[0].id.toString();
    menuList.value = res;
    menuItemList.value = res[0].child;
    activeItemIndex.value = res[0].child[0].id.toString();
    getFormData();
  } catch (error) {
    console.error("获取分类失败:", error);
  }
};

function handleSelect(key: string) {
  const menu = menuList.value.find((item: any) => item.id.toString() === key);
  menuItemList.value = menu.child;
  activeItemIndex.value = menu.child[0].id.toString();
  getFormData();
}

function handleSelectItem(key: string) {
  activeItemIndex.value = key;
  getFormData();
}

async function getFormData() {
  const menuItem = menuItemList.value.find(
    (item: any) => item.id.toString() === activeItemIndex.value
  );
  if (!menuItem.extra) {
    return ElMessage.warning("请先配置表单模板");
  }
  const res = await SysFormTempAPI.getFormData(parseInt(menuItem.extra));
  await getConfigByTemplateId(parseInt(menuItem.extra));
  var rule = formCreate.parseJson(formCreate.parseJson(res.content).rule);
  var option = formCreate.parseJson(formCreate.parseJson(res.content).options);
  console.log(rule);
  rules.value = rule;
  options.value = option;
}

async function getConfigByTemplateId(formId: number) {
  const res = await ConfigAPI.getConfigByTemplateId(formId);
  modelValue.value = res;
}

async function handleSubmit(data: any) {
  const menuItem = menuItemList.value.find(
    (item: any) => item.id.toString() === activeItemIndex.value
  );
  await ConfigAPI.updateConfigByTemplateId(menuItem.extra, data);
  getFormData();
  ElMessage.success("修改成功");
}

onMounted(() => {
  handleQuery();
});
</script>

<style scoped lang="scss">
.layout {
  padding: 10px;
  .el-menu {
    margin-bottom: 20px;
  }
}
</style>
