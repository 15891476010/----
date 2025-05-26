<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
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
      <div class="mb-10px">
        <el-button v-hasPerm="['system:sys-group:add']" type="success" @click="handleOpenDialog()">
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['system:sys-group:delete']"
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
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column key="id" label="组合数据ID" prop="id" min-width="150" align="center" />
        <el-table-column key="name" label="数据组名称" prop="name" min-width="150" align="center" />
        <el-table-column key="info" label="简介" prop="info" min-width="150" align="center" />
        <el-table-column
          key="formId"
          label="form 表单 id"
          prop="formId"
          min-width="150"
          align="center"
        />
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
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              v-hasPerm="['system:sys-group:edit']"
              type="success"
              size="small"
              link
              @click="handleOpenGroupList(scope.row.formId, scope.row.id)"
            >
              <template #icon><List /></template>
              数据列表
            </el-button>
            <el-button
              v-hasPerm="['system:sys-group:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['system:sys-group:delete']"
              type="danger"
              size="small"
              link
              @click="handleDelete(scope.row.id)"
            >
              <template #icon><Delete /></template>
              删除
            </el-button>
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

    <!-- 组合数据分类表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="数据组名称" prop="name">
          <el-input v-model="formData.name" placeholder="数据组名称" />
        </el-form-item>

        <el-form-item label="简介" prop="info">
          <el-input v-model="formData.info" placeholder="简介" />
        </el-form-item>

        <el-form-item label="form 表单 id" prop="formId">
          <el-input v-model="formData.formId" placeholder="请选择表单id" disabled>
            <template #append>
              <el-button @click="handleLinkForm">选择表单</el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
    <GroupList ref="groupListRef" />
    <ElDialog
      v-model="formIndexDialog.visible"
      fullscreen
      :title="formIndexDialog.title"
      draggable
      destroy-on-close
      @close="closeDialog"
    >
      <FormConfigIndex
        :link-btn="true"
        :edit-btn="false"
        :form-id="formData.formId"
        @link="linkFormTemp"
      />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
import GroupList from "./groupList.vue";
defineOptions({
  name: "SysGroup",
  inheritAttrs: false,
});

import SysGroupAPI, {
  SysGroupPageVO,
  SysGroupForm,
  SysGroupPageQuery,
} from "@/api/system/sys-group";
import FormConfigIndex from "@/components/FormConfigIndex/index.vue";

const groupListRef = ref<InstanceType<typeof GroupList>>();

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<SysGroupPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

const formIndexDialog = reactive({
  visible: false,
  title: "",
});

// 组合数据分类表格数据
const pageData = ref<SysGroupPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 组合数据分类表单数据
const formData = reactive<SysGroupForm>({});

// 组合数据分类表单校验规则
const rules = reactive({
  name: [{ required: true, message: "请输入数据组名称", trigger: "blur" }],
  info: [{ required: true, message: "请输入简介", trigger: "blur" }],
  formId: [{ required: true, message: "请选择form 表单 id", trigger: "blur" }],
});

/** 查询组合数据分类 */
function handleQuery() {
  loading.value = true;
  SysGroupAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置组合数据分类查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开组合数据分类弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改组合数据分类";
    SysGroupAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增组合数据分类";
  }
}

/** 提交组合数据分类表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      console.log("formData", formData);
      if (id) {
        SysGroupAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        SysGroupAPI.add(formData)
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

/** 关闭组合数据分类弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除组合数据分类 */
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
      SysGroupAPI.deleteByIds(ids)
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

function handleOpenGroupList(id: number, gid: number) {
  groupListRef.value!.show(id, gid);
}

/**
 * 关联表单
 */
const handleLinkForm = () => {
  formData.formId = formData.formId?.toString();
  formIndexDialog.visible = true;
  formIndexDialog.title = "关联表单";
};

const linkFormTemp = async (formId: number) => {
  formData.formId = formId.toString();
  formIndexDialog.visible = false;
};

const closeDialog = () => {
  formIndexDialog.visible = false;
};

onMounted(() => {
  handleQuery();
});
</script>
