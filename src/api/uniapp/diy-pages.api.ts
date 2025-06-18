import request from "@/utils/request";

// 页面数据类型
export interface DiyPageVO {
  id: number;
  name: string;
  path: string;
  title: string;
  description?: string;
  content: string; // HTML代码内容
  status: "draft" | "published"; // 草稿 | 已发布
  createTime: string;
  updateTime: string;
  publishTime?: string;
}

export interface DiyPageQuery {
  pageNum: number;
  pageSize: number;
  name?: string;
  status?: number;
}

export interface DiyPageForm {
  id?: number;
  name: string;
  path: string;
  title: string;
  description?: string;
  content: string; // HTML代码内容
}

// 获取页面列表
export function getDiyPageList(query: DiyPageQuery) {
  return request({
    url: "/api/uniapp/diy-pages",
    method: "get",
    params: query,
  });
}

// 获取页面详情
export function getDiyPageDetail(id: number) {
  return request({
    url: `/api/uniapp/diy-pages/${id}`,
    method: "get",
  });
}

// 创建页面
export function createDiyPage(data: DiyPageForm) {
  return request({
    url: "/api/uniapp/diy-pages",
    method: "post",
    data,
  });
}

// 更新页面
export function updateDiyPage(data: DiyPageForm) {
  return request({
    url: `/api/uniapp/diy-pages/${data.id}`,
    method: "put",
    data,
  });
}

// 删除页面
export function deleteDiyPage(id: number) {
  return request({
    url: `/api/uniapp/diy-pages/${id}`,
    method: "delete",
  });
}

// 发布页面
export function publishDiyPage(id: number) {
  return request({
    url: `/api/uniapp/diy-pages/${id}/publish`,
    method: "post",
  });
}

// 获取页面预览URL
export function getPreviewUrl(id: number) {
  return request({
    url: `/api/uniapp/diy-pages/${id}/preview`,
    method: "get",
  });
}

// 根据路径获取页面内容（供UniApp端调用）
export function getDiyPageByPath(path: string) {
  return request({
    url: "/api/uniapp/diy-pages/by-path",
    method: "get",
    params: { path },
  });
}
