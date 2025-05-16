<template>
  <div class="app-container">
    <!-- 搜索工具栏 -->
    <el-card class="search-wrapper">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="queryParams.name" placeholder="请输入分类名称" clearable />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            placeholder="请选择状态"
            clearable
            style="width: 100px"
          >
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类类型" prop="type">
          <el-select
            v-model="queryParams.type"
            placeholder="请选择分类类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="(item, index) in typeOptions"
              :key="index"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作工具栏 -->
    <el-card class="table-wrapper">
      <template #header>
        <div class="card-header">
          <el-button type="primary" @click="handleAdd(null)">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </div>
      </template>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        row-key="id"
        :tree-props="{ children: 'child' }"
      >
        <el-table-column prop="id" label="id" width="80" />
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="url" label="英文名称" />
        <el-table-column prop="extra" label="已关联的表单id" />
        <el-table-column prop="path" label="完整路径" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status ? 'success' : 'danger'">
              {{ scope.row.status ? "启用" : "禁用" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" align="center">
          <template #default="scope">
            <el-button type="primary" size="small" link @click="handleAdd(scope.row)">
              <el-icon><Plus /></el-icon>
              新增子分类
            </el-button>
            <el-button type="primary" size="small" link @click="handleLinkForm(scope.row)">
              <el-icon><Link /></el-icon>
              关联表单
            </el-button>
            <el-button type="primary" size="small" link @click="handleUpdate(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" size="small" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      append-to-body
      destroy-on-close
      @close="closeDialog"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="上级分类" prop="pid">
          <el-tree-select
            v-model="form.pid"
            :data="categoryOptions"
            :props="{ label: 'name', value: 'id', children: 'child' }"
            placeholder="请选择上级分类"
            check-strictly
            clearable
          />
        </el-form-item>
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择分类类型">
            <el-option
              v-for="(item, index) in typeOptions"
              :key="index"
              :value="item.value"
              :label="item.label"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="英文名称" prop="url">
          <el-input v-model="form.url" placeholder="请输入URL" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="true">启用</el-radio>
            <el-radio :value="false">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </el-dialog>
    <ElDialog
      v-model="formIndexDialog.visible"
      fullscreen
      :title="formIndexDialog.title"
      draggable
      destroy-on-close
    >
      <FormConfigIndex
        :link-btn="true"
        :edit-btn="false"
        :form-id="form.extra"
        @link="linkFormTemp"
      />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
import FormConfigIndex from "@/components/FormConfigIndex/index.vue";
import CategoryAPI, {
  CategoryPageQuery,
  CategoryPageVO,
  CategoryRequest,
} from "@/api/system/category.api";
import { FormRules, FormInstance } from "element-plus";
import { CategoryTypeEnum } from "@/enums";

defineOptions({
  name: "Category",
  inheritAttrs: false,
});

const typeOptions = ref<OptionType[]>([
  {
    label: "产品分类",
    value: CategoryTypeEnum.Product,
  },
  {
    label: "附件分类",
    value: CategoryTypeEnum.Attachment,
  },
  {
    label: "文章分类",
    value: CategoryTypeEnum.Article,
  },
  {
    label: "设置分类",
    value: CategoryTypeEnum.Settings,
  },
  {
    label: "菜单分类",
    value: CategoryTypeEnum.Menu,
  },
  {
    label: "配置分类",
    value: CategoryTypeEnum.Configuration,
  },
  {
    label: "秒杀配置",
    value: CategoryTypeEnum.Seckill,
  },
]);

// 查询参数
const queryParams = reactive<CategoryPageQuery>({
  name: "",
  status: null,
});

const formIndexDialog = reactive({
  visible: false,
  title: "",
});
// 表单引用
const formRef = ref<FormInstance>();

// 分类选项
const categoryOptions = ref<CategoryPageVO[]>([]);

// 表格数据
const tableData = ref<CategoryPageVO[]>([]);
const loading = ref(false);

// 查询表单引用
const queryFormRef = ref<FormInstance>();

// 查询方法
const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await CategoryAPI.getTree(queryParams);
    tableData.value = res;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// 重置查询
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

// 对话框状态
const dialog = reactive({
  visible: false,
  title: "",
  isEdit: false,
});

// 表单对象
const form = reactive<CategoryRequest>({
  id: undefined,
  pid: 0,
  name: "",
  type: 1, // 默认类型，根据实际需求设置
  url: "",
  extra: "",
  sort: 0,
  status: true,
});

// 表单校验规则
const rules = reactive<FormRules>({
  name: [
    { required: true, message: "请输入分类名称", trigger: "blur" },
    { min: 1, max: 50, message: "长度在 2 到 50 个字符", trigger: "blur" },
  ],
  pid: [{ required: true, message: "请选择父级分类", trigger: "change" }],
  type: [{ required: true, message: "请选择类型", trigger: "change" }],
  sort: [{ required: true, message: "请输入排序号", trigger: "blur" }],
  status: [{ required: true, message: "请选择状态", trigger: "change" }],
});

// 获取分类选项
const getCategoryOptions = async () => {
  try {
    const res = await CategoryAPI.getTree();
    categoryOptions.value = [{ id: 0, name: "顶级分类", pid: -1 }].concat(res as any);
  } catch (error) {
    console.error(error);
  }
};

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields();
  for (const key in form) {
    form[key as keyof typeof form] = undefined;
  }
  form.pid = 0;
  form.sort = 0;
};

// 添加分类
const handleAdd = (row: CategoryPageVO | null) => {
  resetForm();
  if (row) {
    form.pid = row.id;
    form.type = row.type || 1;
  }
  dialog.title = "添加分类";
  dialog.isEdit = false;
  dialog.visible = true;
  getCategoryOptions();
};

// 修改分类
const handleUpdate = (row: CategoryPageVO) => {
  resetForm();
  dialog.title = "修改分类";
  dialog.isEdit = true;
  dialog.visible = true;
  getCategoryOptions();
  Object.assign(form, row);
};

// 提交表单
const submitForm = async () => {
  try {
    if (form.id) {
      // 更新分类
      await CategoryAPI.update(form);
      ElMessage.success("修改成功");
    } else {
      // 添加分类
      await CategoryAPI.add(form);
      ElMessage.success("添加成功");
    }
    resetForm();
    dialog.visible = false;
    handleQuery();
  } catch (error) {
    console.error(error);
    ElMessage.error("操作失败");
  }
};

// 删除分类
const handleDelete = (row: CategoryPageVO) => {
  if (!row.id) {
    ElMessage.warning("无法删除未保存的分类");
    return;
  }

  // 检查是否有子分类
  if (row.child && row.child.length > 0) {
    ElMessage.warning("请先删除子分类");
    return;
  }

  ElMessageBox.confirm(`确认删除分类 ${row.name} 吗？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await CategoryAPI.delete(row.id as number);
        ElMessage.success("删除成功");
        handleQuery();
      } catch (error) {
        console.error(error);
        ElMessage.error("删除失败");
      }
    })
    .catch(() => {
      // 取消删除
    });
};

/**
 * 关联表单
 */
const handleLinkForm = (row: CategoryPageVO) => {
  Object.assign(form, row);
  formIndexDialog.visible = true;
  formIndexDialog.title = "关联表单";
};

const linkFormTemp = async (formId: number) => {
  try {
    await CategoryAPI.bindForm({
      id: form.id as number,
      formId: formId.toString(),
    });
    formIndexDialog.visible = false;
    ElMessage.success(formId ? "关联成功" : "取消关联成功");
    handleQuery();
  } catch (error) {
    console.error(error);
    ElMessage.error("操作失败");
  }
};

const closeDialog = () => {
  console.log("关闭");
  resetForm();
  dialog.visible = false;
};

onMounted(() => {
  handleQuery();
});
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.search-wrapper {
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
