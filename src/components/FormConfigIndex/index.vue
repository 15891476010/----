<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="表单模板id" prop="id">
          <el-input
            v-model="queryParams.id"
            placeholder="表单模板id"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="表单名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="表单名称"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <template #icon><Search /></template>
            搜索
          </el-button>
          <el-button @click="handleResetQuery">
            <template #icon><Refresh /></template>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never">
      <div v-if="editBtn" class="mb-10px">
        <el-button
          v-hasPerm="['system:sys-form-temp:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['system:sys-form-temp:delete']"
          type="danger"
          :disabled="removeIds.length === 0"
          @click="handleDelete()"
        >
          <template #icon><Delete /></template>
          删除
        </el-button>
      </div>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column v-if="!linkBtn" type="selection" width="55" align="center" />
        <el-table-column key="id" label="表单模板id" prop="id" min-width="150" align="center" />
        <el-table-column key="name" label="表单名称" prop="name" min-width="150" align="center" />
        <el-table-column key="info" label="表单简介" prop="info" min-width="150" align="center" />
        <el-table-column
          key="createTime"
          label="创建时间"
          prop="createTime"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="updateTime"
          label="更新时间"
          prop="updateTime"
          min-width="150"
          align="center"
        />
        <el-table-column fixed="right" label="操作" width="220" align="center">
          <template #default="scope">
            <el-button
              v-if="editBtn"
              v-hasPerm="['system:sys-form-temp:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-if="editBtn"
              v-hasPerm="['system:sys-form-temp:delete']"
              type="danger"
              size="small"
              link
              @click="handleDelete(scope.row.id)"
            >
              <template #icon><Delete /></template>
              删除
            </el-button>
            <ElButton v-if="linkBtn" type="primary" link @click="handleLinkFormTemp(scope.row.id)">
              <template #icon><Link /></template>
              关联
            </ElButton>
            <ElButton
              v-if="linkBtn && scope.row.id == formId"
              type="danger"
              link
              @click="handleDelLinkForm()"
            >
              <template #icon><Delete /></template>
              取消关联
            </ElButton>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery()"
      />
    </el-card>

    <!-- 表单模板表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="表单名称" prop="name">
          <el-input v-model="formData.name" placeholder="表单名称" />
        </el-form-item>

        <el-form-item label="表单简介" prop="info">
          <el-input v-model="formData.info" placeholder="表单简介" />
        </el-form-item>

        <el-form-item label="表单内容" prop="content">
          <el-input v-model="formData.content" type="textarea" placeholder="表单内容" />
        </el-form-item>

        <el-form-item label="创建时间" prop="createTime">
          <el-input v-model="formData.createTime" placeholder="创建时间" />
        </el-form-item>

        <el-form-item label="更新时间" prop="updateTime">
          <el-input v-model="formData.updateTime" placeholder="更新时间" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
    <FormConfigEdit ref="editRef" :title="dialogTitle" @save="handleSave" />
  </div>
</template>

<script setup lang="ts">
import FormConfigEdit from "./edit.vue";
defineOptions({
  name: "SysFormIndex",
  inheritAttrs: false,
});

import SysFormTempAPI, {
  SysFormTempPageVO,
  SysFormTempForm,
  SysFormTempPageQuery,
} from "@/api/system/sys-form-temp";

const props = defineProps({
  editBtn: {
    type: Boolean,
    default: true,
  },
  linkBtn: {
    type: Boolean,
    default: false,
  },
  formId: {
    type: String,
    default: "0",
  },
});
const { editBtn, linkBtn, formId } = toRefs(props);

const editRef = ref();

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<SysFormTempPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 表单模板表格数据
const pageData = ref<SysFormTempPageVO[]>([]);

const dialogTitle = ref("");
// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 表单模板表单数据
const formData = reactive<SysFormTempForm>({});

// 表单模板表单校验规则
const rules = reactive({
  name: [{ required: true, message: "请输入表单名称", trigger: "blur" }],
  info: [{ required: true, message: "请输入表单简介", trigger: "blur" }],
  content: [{ required: true, message: "请输入表单内容", trigger: "blur" }],
});

/** 查询表单模板 */
function handleQuery() {
  loading.value = true;
  SysFormTempAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置表单模板查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开表单模板弹窗 */
async function handleOpenDialog(id?: number) {
  // dialog.visible = true;
  if (id) {
    dialogTitle.value = "修改表单模板";
    const res: any = await SysFormTempAPI.getFormData(id);
    Object.assign(formData, res);
    editRef.value?.show(JSON.parse(res.content));
  } else {
    dialogTitle.value = "新增表单模板";
    editRef.value?.show({});
  }
}

function handleSave(data: any) {
  dialog.visible = true;
  dialog.title = "表单模板";
  formData.content = data;
}

/** 提交表单模板表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      console.log(formData, id);
      if (id) {
        SysFormTempAPI.update(formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        SysFormTempAPI.add(formData)
          .then(() => {
            ElMessage.success("新增成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
}

/** 关闭表单模板弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
  editRef.value?.close();
}

/** 删除表单模板 */
function handleDelete(id?: number) {
  const ids = [id || removeIds.value].join(",");
  if (!ids) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(
    () => {
      loading.value = true;
      SysFormTempAPI.deleteByIds(ids)
        .then(() => {
          ElMessage.success("删除成功");
          handleResetQuery();
        })
        .finally(() => (loading.value = false));
    },
    () => {
      ElMessage.info("已取消删除");
    }
  );
}

/** 关联表单模板 */
function handleLinkFormTemp(id?: number) {
  emit("link", id);
}

function handleDelLinkForm() {
  emit("link", "");
}

const emit = defineEmits(["link"]);

onMounted(() => {
  handleQuery();
});
</script>
