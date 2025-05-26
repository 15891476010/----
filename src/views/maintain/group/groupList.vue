<template>
  <el-dialog v-model="isShow" fullscreen title="组合数据列表" align-center>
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
          <el-button
            v-hasPerm="['system:sys-group-data:add']"
            type="success"
            @click="handleOpenDialog()"
          >
            <template #icon><Plus /></template>
            新增
          </el-button>
          <el-button
            v-hasPerm="['system:sys-group-data:delete']"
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
          <el-table-column key="id" label="ID" prop="id" min-width="150" align="center" />
          <!-- 循环显示JSON数据的每个字段 -->
          <template v-if="formConf.rule.length > 0">
            <template v-for="(item, index) in formConf.rule" :key="index">
              <el-table-column
                :label="item.title || item.props?.title || '字段' + (index + 1)"
                min-width="150"
                align="center"
              >
                <template #default="scope">
                  <div
                    v-if="
                      item.type === 'FcUploadImage' || ['img', 'image', 'pic'].includes(item.field)
                    "
                    class="demo-image__preview"
                  >
                    <el-image
                      style="width: 36px; height: 36px"
                      :src="indexData.imagePrefix + scope.row.value[index]?.value || ''"
                      :preview-src-list="[
                        indexData.imagePrefix + scope.row.value[index]?.value || '',
                      ]"
                    />
                  </div>
                  <span v-else>{{ scope.row.value[index]?.value }}</span>
                </template>
              </el-table-column>
            </template>
          </template>
          <el-table-column key="sort" label="数据排序" prop="sort" min-width="150" align="center" />
          <el-table-column key="status" label="状态" prop="status" min-width="150" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success">显示</el-tag>
              <el-tag v-else type="danger">隐藏</el-tag>
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="220">
            <template #default="scope">
              <el-button
                v-hasPerm="['system:sys-group-data:edit']"
                type="primary"
                size="small"
                link
                @click="handleOpenDialog(scope.row.id)"
              >
                <template #icon><Edit /></template>
                编辑
              </el-button>
              <el-button
                v-hasPerm="['system:sys-group-data:delete']"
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

      <!-- 组合分类数据表单弹窗 -->
      <el-dialog
        v-model="dialog.visible"
        :title="dialog.title"
        width="500px"
        destroy-on-close
        @close="handleCloseDialog"
      >
        <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
          <el-form-item label="数据排序" prop="sort">
            <el-input v-model="formData.sort" placeholder="数据排序" />
          </el-form-item>

          <el-form-item label="状态" prop="status">
            <el-switch
              v-model="formData.status"
              inline-prompt
              active-text="启用"
              inactive-text="禁用"
            />
          </el-form-item>
          <FormCreateIndex
            ref="formCreateIndexRef"
            :rule="formConf.rule"
            :options="formConf.options"
            @submit="handleSubmit"
          />
        </el-form>
      </el-dialog>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import SysFormTempAPI from "@/api/system/sys-form-temp";
import FormCreateIndex from "@/components/FormCreateIndex/index.vue";
import { getIndexData } from "@/utils/auth";

const indexData = getIndexData();
defineOptions({
  name: "SysGroupData",
  inheritAttrs: false,
});

import SysGroupDataAPI, {
  SysGroupDataPageVO,
  SysGroupDataForm,
  SysGroupDataPageQuery,
} from "@/api/system/sys-group-data";

const formCreateIndexRef = ref();

const isShow = ref(false);
const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const formConf = ref({
  rule: [],
  options: [],
  modeValue: {},
});

const queryParams = reactive<SysGroupDataPageQuery>({
  pageNum: 1,
  pageSize: 10,
  gid: 0,
});

const fromId = ref(0);

// 组合分类数据表格数据
const pageData = ref<SysGroupDataPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 组合分类数据表单数据
const formData = reactive<SysGroupDataForm>({
  sort: 0,
  status: true,
});

// 组合分类数据表单校验规则
const rules = reactive({
  sort: [{ required: true, message: "请输入数据排序", trigger: "blur" }],
  status: [{ required: true, message: "请输入状态", trigger: "blur" }],
});

/** 查询组合分类数据 */
function handleQuery() {
  loading.value = true;
  SysGroupDataAPI.getPage(queryParams)
    .then((data) => {
      data.list.forEach((item) => {
        item.value = JSON.parse(item.value);
      });
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
async function getFormTemp() {
  const res = await SysFormTempAPI.getFormData(fromId.value);
  formConf.value.rule = JSON.parse(JSON.parse(res.content).rule);
  formConf.value.options = JSON.parse(JSON.parse(res.content).options);
}

/** 重置组合分类数据查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开组合分类数据弹窗 */
async function handleOpenDialog(id?: number) {
  await getFormTemp();
  dialog.visible = true;
  if (id) {
    dialog.title = "修改组合分类数据";
    SysGroupDataAPI.getFormData(id).then((data) => {
      formConf.value.rule = JSON.parse(data.value);
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增组合分类数据";
  }
}

/** 提交组合分类数据表单 */
function handleSubmit(data: any, rule?: any) {
  formData.value = JSON.stringify(rule);
  formData.gid = queryParams.gid;
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        SysGroupDataAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        SysGroupDataAPI.add(formData)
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

/** 关闭组合分类数据弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除组合分类数据 */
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
      SysGroupDataAPI.deleteByIds(ids)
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
function show(id?: number, gid?: number) {
  queryParams.gid = gid;
  fromId.value = id;
  handleQuery();
  getFormTemp();
  isShow.value = true;
}

defineExpose({
  show,
});

onMounted(() => {});
</script>
