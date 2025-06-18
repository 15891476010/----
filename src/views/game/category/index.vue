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
        <el-button
          v-hasPerm="['game:game-category:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['game:game-category:delete']"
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
        <el-table-column key="id" label="游戏id" prop="id" min-width="150" align="center" />
        <el-table-column
          key="title"
          label="游戏分类名称"
          prop="title"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="gameType"
          label="游戏类型"
          prop="gameType"
          min-width="150"
          align="center"
        />
        <el-table-column key="icon" label="选中游戏图标" prop="icon" min-width="150" align="center">
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.icon"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column
          key="noIcon"
          label="未选中图标"
          prop="noIcon"
          min-width="150"
          align="center"
        >
          <template #default="scope">
            <el-image
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.noIcon"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
        <el-table-column key="status" label="状态" prop="status" min-width="150" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status" type="success">显示</el-tag>
            <el-tag v-else type="danger">隐藏</el-tag>
          </template>
        </el-table-column>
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
              v-hasPerm="['game:game-category:edit']"
              type="success"
              size="small"
              link
              @click="handleOpenDataDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              游戏列表
            </el-button>
            <el-button
              v-hasPerm="['game:game-category:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['game:game-category:delete']"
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

    <!-- 游戏分类表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="游戏分类名称" prop="title">
          <el-input v-model="formData.title" placeholder="游戏分类名称" />
        </el-form-item>

        <el-form-item label="游戏类型" prop="title">
          <el-input v-model="formData.gameType" placeholder="游戏类型" />
        </el-form-item>

        <el-form-item label="选中时分类图标" prop="icon">
          <ElButton type="primary" @click="handleChooseIcon(true)">选择图标</ElButton>
          <el-image
            v-if="formData.icon"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.icon"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="未选中分类图标" prop="noIcon">
          <ElButton type="primary" @click="handleChooseIcon(false)">选择图标</ElButton>
          <el-image
            v-if="formData.noIcon"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.noIcon"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch v-model="formData.status" :active-value="true" :inactive-value="false" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input v-model="formData.sort" placeholder="排序" type="number" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
    <ElDialog v-model="isShow" width="90vw" :title="title" align-center destroy-on-close>
      <PictureCom :choose-btn="true" @choose="handleChoose" />
    </ElDialog>
    <GameCategoryData ref="gameCategoryDataRef" />
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "GameCategory",
  inheritAttrs: false,
});
import { getIndexData } from "@/utils/auth";
import GameCategoryData from "@/views/game/data_list/index.vue";

import GameCategoryAPI, {
  GameCategoryPageVO,
  GameCategoryForm,
  GameCategoryPageQuery,
} from "@/api/game/game-category";

import PictureCom from "@/views/maintain/picture/index.vue";

const gameCategoryDataRef = ref();

const indexData = getIndexData();

const isShow = ref(false);
const title = ref("图片选择");
const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const activeIncon = ref<boolean>(true);

const queryParams = reactive<GameCategoryPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 游戏分类表格数据
const pageData = ref<GameCategoryPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 游戏分类表单数据
const formData = reactive<GameCategoryForm>({
  status: true,
  sort: 0,
});

// 游戏分类表单校验规则
const rules = reactive({});

/** 查询游戏分类 */
function handleQuery() {
  loading.value = true;
  GameCategoryAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置游戏分类查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开游戏分类弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改游戏分类";
    GameCategoryAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增游戏分类";
  }
}

/** 提交游戏分类表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        GameCategoryAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        GameCategoryAPI.add(formData)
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

/** 关闭游戏分类弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除游戏分类 */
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
      GameCategoryAPI.deleteByIds(ids)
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

function handleChooseIcon(type) {
  activeIncon.value = type;
  isShow.value = true;
}

function handleChoose(data: any) {
  if (activeIncon.value) {
    formData.icon = data.sattDir;
  } else {
    formData.noIcon = data.sattDir;
  }
  isShow.value = false;
}

function handleOpenDataDialog(id: number) {
  gameCategoryDataRef.value!.show(id);
}

onMounted(() => {
  handleQuery();
});
</script>
