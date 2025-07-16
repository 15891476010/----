<template>
  <ElDialog v-model="isShow" width="90vw" fullscreen :title="title" align-center destroy-on-close>
    <div class="app-container">
      <div class="search-bar">
        <el-form ref="queryFormRef" :model="queryParams" :inline="true">
          <el-form-item label="游戏标题" prop="title">
            <el-input
              v-model="queryParams.title"
              placeholder="游戏标题"
              clearable
              @keyup.enter="handleQuery()"
            />
          </el-form-item>
          <el-form-item label="游戏供应商" prop="provider">
            <el-select v-model="queryParams.provider" style="width: 240px">
              <el-option
                v-for="item in providerList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-switch v-model="queryParams.status" :active-value="true" :inactive-value="false" />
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
            <el-button type="primary" @click="handleImportExcel">
              <template #icon><Upload /></template>
              导入Excel
            </el-button>
            <input
              ref="excelInput"
              type="file"
              accept=".xlsx,.xls"
              style="display: none"
              @change="onExcelChange"
            />
          </el-form-item>
        </el-form>
      </div>

      <el-card shadow="never">
        <div class="mb-10px">
          <el-button
            v-hasPerm="['game:game-category-data:add']"
            type="success"
            @click="handleOpenDialog()"
          >
            <template #icon><Plus /></template>
            新增
          </el-button>
          <el-button
            v-hasPerm="['game:game-category-data:delete']"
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
            label="游戏标题"
            prop="title"
            min-width="150"
            align="center"
          />
          <el-table-column
            key="icon"
            label="选中游戏图标"
            prop="icon"
            min-width="150"
            align="center"
          >
            <template #default="scope">
              <el-image style="width: 50px; height: 50px" :src="scope.row.icon" fit="contain" />
            </template>
          </el-table-column>
          <el-table-column key="sort" label="排序" prop="sort" min-width="150" align="center" />
          <el-table-column
            key="provider"
            label="供应商"
            prop="provider"
            min-width="150"
            align="center"
          />
          <el-table-column key="status" label="状态" prop="status" min-width="150" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status" type="success">显示</el-tag>
              <el-tag v-else type="danger">隐藏</el-tag>
            </template>
          </el-table-column>
          <el-table-column key="isHot" label="热门" prop="isHot" min-width="150" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.isHot" type="success">是</el-tag>
              <el-tag v-else type="danger">否</el-tag>
            </template>
          </el-table-column>
          <el-table-column key="tag" label="标签" prop="tag" min-width="150" align="center" />
          <el-table-column
            key="platType"
            label="游戏平台"
            prop="platType"
            min-width="150"
            align="center"
          />
          <el-table-column
            key="zhHans"
            label="简体中文"
            prop="zhHans"
            min-width="150"
            align="center"
          />
          <el-table-column
            key="zhHant"
            label="繁体中文"
            prop="zhHant"
            min-width="150"
            align="center"
          />
          <el-table-column key="en" label="英语" prop="en" min-width="150" align="center" />
          <el-table-column
            key="ingress"
            label="支持终端"
            prop="ingress"
            min-width="150"
            align="center"
          >
            <template #default="scope">
              <el-tag v-if="scope.row.ingress == 1" type="success">手机网页端</el-tag>
              <el-tag v-else-if="scope.row.ingress == 2" type="primary">电脑网页端</el-tag>
              <el-tag v-else-if="scope.row.ingress == 3" type="warning">手机/电脑网页端</el-tag>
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
                v-hasPerm="['game:game-category-data:edit']"
                type="primary"
                size="small"
                link
                @click="handleOpenDialog(scope.row.id)"
              >
                <template #icon><Edit /></template>
                编辑
              </el-button>
              <el-button
                v-hasPerm="['game:game-category-data:delete']"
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

      <!-- 游戏列表单弹窗 -->
      <el-dialog
        v-model="dialog.visible"
        :title="dialog.title"
        width="500px"
        @close="handleCloseDialog"
      >
        <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
          <el-form-item label="游戏标题" prop="title">
            <el-input v-model="formData.title" placeholder="游戏标题" />
          </el-form-item>

          <el-form-item label="未选中分类图标" prop="icon">
            <ElButton type="primary" @click="handleChooseIcon">选择图标</ElButton>
            <el-image
              v-if="formData.icon"
              style="width: 100px; height: 100px"
              :src="indexData.imagePrefix + formData.icon"
              fit="contain"
            />
          </el-form-item>

          <el-form-item label="描述标签" prop="tag">
            <el-input v-model="formData.tag" placeholder="描述标签(PG/BB)" />
          </el-form-item>

          <el-form-item label="游戏供应商" prop="provider">
            <el-select v-model="formData.provider" style="width: 240px">
              <el-option
                v-for="item in providerList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="排序" prop="sort">
            <el-input v-model="formData.sort" placeholder="排序" />
          </el-form-item>

          <el-form-item label="状态" prop="status">
            <el-switch v-model="formData.status" :active-value="true" :inactive-value="false" />
          </el-form-item>
          <el-form-item label="是否热门" prop="isHot">
            <el-switch v-model="formData.isHot" :active-value="true" :inactive-value="false" />
          </el-form-item>

          <el-form-item label="跳转链接" prop="targetUrl">
            <el-input v-model="formData.targetUrl" placeholder="跳转链接" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button type="primary" @click="handleSubmit()">确定</el-button>
            <el-button @click="handleCloseDialog()">取消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <ElDialog v-model="isShowPicture" width="90vw" :title="title" align-center destroy-on-close>
      <PictureCom :choose-btn="true" @choose="handleChoose" />
    </ElDialog>
  </ElDialog>
</template>

<script setup lang="ts">
import PictureCom from "@/views/maintain/picture/index.vue";
import AttachmentAPI from "@/api/system/attachment";
import GameAPI from "@/api/game/game";
// @ts-ignore
import * as XLSX from "xlsx";

defineOptions({
  name: "GameCategoryData",
  inheritAttrs: false,
});

import GameCategoryDataAPI, {
  GameCategoryDataPageVO,
  GameCategoryDataForm,
  GameCategoryDataPageQuery,
} from "@/api/game/game-category-data";
import { getIndexData } from "@/utils/auth";
const indexData = getIndexData();

const props = defineProps({
  title: {
    type: String,
    default: "游戏分类数据",
  },
});

const isShowPicture = ref(false);

const { title } = toRefs(props);

const isShow = ref(false);

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<GameCategoryDataPageQuery>({
  pageNum: 1,
  pageSize: 10,
  status: true,
  pid: 0,
  provider: "",
});

// 游戏列表格数据
const pageData = ref<GameCategoryDataPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

const providerList = ref<any>([]);

// 游戏列表单数据
const formData = reactive<GameCategoryDataForm & { tag?: string }>({
  status: 1,
  tag: "",
  isHot: false,
});

// 游戏列表单校验规则
const rules = reactive({
  pid: [{ required: true, message: "请输入游戏分类id", trigger: "blur" }],
});

const excelInput = ref();

defineExpose({
  show,
});

function show(id: number) {
  formData.pid = id;
  queryParams.pid = id;
  isShow.value = true;
  handleQuery();
}

function getProviderList() {
  GameAPI.getProviderList().then((res) => {
    console.log(res);
    providerList.value = res;
  });
}

/** 查询游戏列 */
function handleQuery() {
  loading.value = true;
  GameCategoryDataAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置游戏列查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开游戏列弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改游戏列";
    GameCategoryDataAPI.getFormData(id).then((data) => {
      Object.assign(formData, data);
    });
  } else {
    dialog.title = "新增游戏列";
  }
}

/** 提交游戏列表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        GameCategoryDataAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        GameCategoryDataAPI.add(formData)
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

/** 关闭游戏列弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除游戏列 */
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
      GameCategoryDataAPI.deleteByIds(ids)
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

function handleImportExcel() {
  (excelInput.value as HTMLInputElement).click();
}

async function onExcelChange(e: Event) {
  const files = (e.target as HTMLInputElement).files;
  if (!files || files.length === 0) return;
  const file = files[0];
  const reader = new FileReader();
  reader.onload = async (evt) => {
    const data = evt.target?.result;
    const workbook = XLSX.read(data, { type: "binary" });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    if (!jsonData || jsonData.length < 2) {
      ElMessage.error("Excel内容为空或格式不正确");
      return;
    }
    const [header, ...rows] = jsonData as any[][];
    const fieldMap: Record<string, string> = {
      "CN Name": "title",
      "Game Name": "iconName",
      "Game ID": "targetUrl",
      // "CN Name": "tag", // tag固定为PG，不用映射
      // icon特殊处理
    };
    const dataList = rows.map((row) => {
      const obj: any = {};
      header.forEach((col: string, idx: number) => {
        const key = fieldMap[col];
        if (key) obj[key] = row[idx];
      });
      obj.pid = queryParams.pid;
      obj.tag = "PG";
      obj.sort = 0;
      obj.status = 1;
      obj.targetUrl = row[header.indexOf("Game ID")];
      return obj;
    });
    try {
      loading.value = true;
      for (const item of dataList) {
        // 通过getFormData获取icon字段
        if (item.targetUrl) {
          item.icon = await AttachmentAPI.getFileUrl(item.iconName);
          // 移除iconName字段
          delete item.iconName;
        }
        await GameCategoryDataAPI.add(item);
      }
      ElMessage.success("导入成功");
      handleResetQuery();
    } catch {
      ElMessage.error("导入失败");
    } finally {
      loading.value = false;
    }
  };
  reader.readAsBinaryString(file);
}

onMounted(() => {
  handleQuery();
  getProviderList();
});
</script>
