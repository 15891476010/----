<template>
  <div class="app-container">
    <div class="search-bar">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="平台名称" prop="platTypeName">
          <el-input
            v-model="queryParams.platTypeName"
            placeholder="平台名称"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="平台参数" prop="platType">
          <el-input
            v-model="queryParams.platType"
            placeholder="平台参数"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="支持的币种" prop="currencys">
          <el-select
            v-model="queryParams.currencys"
            placeholder="请选择支持的币种"
            clearable
            multiple
            style="width: 200px"
            @change="handleQuery()"
          >
            <el-option
              v-for="item in currencysOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="支持的游戏类型" prop="gameType">
          <el-select
            v-model="queryParams.gameType"
            placeholder="请选择支持的游戏类型"
            clearable
            multiple
            style="width: 200px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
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
      <div class="mb-10px">
        <el-button
          v-hasPerm="['game:game-plat-type:add']"
          type="success"
          @click="handleOpenDialog()"
        >
          <template #icon><Plus /></template>
          新增
        </el-button>
        <el-button
          v-hasPerm="['game:game-plat-type:delete']"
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
        <el-table-column key="id" label="id" prop="id" min-width="55" align="center" />
        <el-table-column
          key="platTypeName"
          label="平台名称"
          prop="platTypeName"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="platType"
          label="平台参数"
          prop="platType"
          min-width="150"
          align="center"
        />
        <el-table-column label="支持的币种" width="150" align="center">
          <template #default="scope">
            <el-tag
              v-for="(item, index) in scope.row.currencys"
              :key="index"
              size="small"
              :type="index % 2 === 0 ? 'primary' : 'success'"
            >
              {{ item }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="支持的游戏类型" min-width="150" align="center">
          <template #default="scope">
            <el-tag
              v-for="(item, index) in scope.row.gameType"
              :key="index"
              size="small"
              :type="index % 2 === 0 ? 'primary' : 'success'"
            >
              {{ getOptionsKey(item) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          key="gameCode"
          label="游戏代码"
          prop="gameCode"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="gameMaterial"
          label="游戏素材"
          prop="gameMaterial"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="materialAccount"
          label="游戏素材账号"
          prop="materialAccount"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="materialPwd"
          label="游戏素材密码"
          prop="materialPwd"
          min-width="150"
          align="center"
        />
        <el-table-column key="icon" label="平台图标" prop="icon" min-width="150" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.icon"
              style="width: 50px; height: 50px"
              :src="indexData.imagePrefix + scope.row.icon"
              fit="contain"
            />
          </template>
        </el-table-column>
        <el-table-column
          key="status"
          label="状态(是否维修)"
          prop="status"
          min-width="150"
          align="center"
        />
        <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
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
              v-hasPerm="['game:game-plat-type:edit']"
              type="success"
              size="small"
              link
              @click="updateGameList(scope.row)"
            >
              <template #icon><Edit /></template>
              更新游戏
            </el-button>
            <el-button
              v-hasPerm="['game:game-plat-type:edit']"
              type="primary"
              size="small"
              link
              @click="handleOpenDialog(scope.row.id)"
            >
              <template #icon><Edit /></template>
              编辑
            </el-button>
            <el-button
              v-hasPerm="['game:game-plat-type:delete']"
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

    <!-- 游戏平台列表表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="50%"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="平台名称" prop="platTypeName">
          <el-input v-model="formData.platTypeName" placeholder="平台名称" />
        </el-form-item>

        <el-form-item label="平台参数" prop="platType">
          <el-input v-model="formData.platType" placeholder="平台参数" />
        </el-form-item>

        <el-form-item label="支持的币种" prop="currencys">
          <el-select
            v-model="formData.currencys"
            placeholder="请选择支持的币种"
            clearable
            multiple
            style="width: 200px"
          >
            <el-option
              v-for="item in currencysOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="支持的游戏类型" prop="gameType">
          <el-select
            v-model="formData.gameType"
            placeholder="请选择支持的游戏类型"
            clearable
            multiple
            style="width: 200px"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="游戏代码" prop="gameCode">
          <el-input v-model="formData.gameCode" placeholder="游戏代码" />
        </el-form-item>

        <el-form-item label="游戏素材" prop="gameMaterial">
          <el-input v-model="formData.gameMaterial" placeholder="游戏素材" />
        </el-form-item>

        <el-form-item label="游戏素材账号" prop="materialAccount">
          <el-input v-model="formData.materialAccount" placeholder="游戏素材账号" />
        </el-form-item>

        <el-form-item label="游戏素材密码" prop="materialPwd">
          <el-input v-model="formData.materialPwd" placeholder="游戏素材密码" />
        </el-form-item>

        <el-form-item label="平台图标" prop="icon">
          <ElButton type="primary" @click="handleChooseIcon">icon</ElButton>
          <el-image
            v-if="formData.icon"
            style="width: 100px; height: 100px"
            :src="indexData.imagePrefix + formData.icon"
            fit="contain"
          />
        </el-form-item>

        <el-form-item label="状态(是否维修)" prop="status">
          <el-switch v-model="formData.status" :active-value="true" :inactive-value="false" />
        </el-form-item>

        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" placeholder="排序" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
    <ElDialog v-model="isShowPicture" width="90vw" title="选择图标" align-center destroy-on-close>
      <PictureCom :choose-btn="true" @choose="handleChoose" />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "GamePlatType",
  inheritAttrs: false,
});
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();
import PictureCom from "@/views/maintain/picture/index.vue";
const isShowPicture = ref(false);
import GameCategoryAPI from "@/api/game/game-category";
import { useDictStore } from "@/store";
const dictStore = useDictStore();

import GamePlatTypeAPI, {
  GamePlatTypePageVO,
  GamePlatTypeForm,
  GamePlatTypePageQuery,
} from "@/api/game/game-plat-type";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const options = ref([]);

const queryParams = reactive<GamePlatTypePageQuery>({
  pageNum: 1,
  pageSize: 10,
});

const currencysOptions = ref([]);

// 游戏平台列表表格数据
const pageData = ref<GamePlatTypePageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 游戏平台列表表单数据
const formData = reactive<GamePlatTypeForm>({});

// 游戏平台列表表单校验规则
const rules = reactive({
  platTypeName: [{ required: true, message: "请输入平台名称", trigger: "blur" }],
  platType: [{ required: true, message: "请输入平台参数", trigger: "blur" }],
  currencys: [{ required: true, message: "请输入支持的币种", trigger: "blur" }],
  gameType: [{ required: true, message: "请输入支持的游戏类型", trigger: "blur" }],
});

/** 查询游戏平台列表 */
function handleQuery() {
  loading.value = true;
  GamePlatTypeAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置游戏平台列表查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开游戏平台列表弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改游戏平台列表";
    GamePlatTypeAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增游戏平台列表";
  }
}

/** 提交游戏平台列表表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        GamePlatTypeAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        GamePlatTypeAPI.add(formData)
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

/** 关闭游戏平台列表弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除游戏平台列表 */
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
      GamePlatTypeAPI.deleteByIds(ids)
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

function handleChooseIcon() {
  isShowPicture.value = true;
}
function handleChoose(data: any) {
  formData.icon = data.sattDir;
  isShowPicture.value = false;
}

async function getOptions() {
  const res = await GameCategoryAPI.getOptions();
  options.value = res;
  await dictStore.loadDictItems("currency");
  currencysOptions.value = dictStore.getDictItems("currency");
}

function getOptionsKey(value: string) {
  return options.value.find((item: any) => item.value === value)?.label;
}

function updateGameList(row: any) {
  console.log(row);
  loading.value = true;
  GamePlatTypeAPI.getGamePlatType(row.platType)
    .then(() => {
      ElMessage.success("更新成功");
      handleResetQuery();
    })
    .finally(() => (loading.value = false));
}

onMounted(() => {
  handleQuery();
  getOptions();
});
</script>
