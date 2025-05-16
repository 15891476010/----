import request from "@/utils/request";

const CONFIG_BASE_URL = "/api/v1/category";

const CategoryAPI = {
  /**
   * 获取tree结构的列表
   *
   * @param queryParams 查询参数
   */
  getTree(queryParams?: CategoryPageQuery) {
    return request<any, CategoryPageVO[]>({
      url: `${CONFIG_BASE_URL}/tree`,
      method: "get",
      params: queryParams,
    });
  },

  /**
   * 添加分类
   *
   * @param data 分类数据
   */
  add(data: CategoryRequest) {
    return request({
      url: `${CONFIG_BASE_URL}/add`,
      method: "post",
      data,
    });
  },

  /**
   * 更新分类
   *
   * @param data 分类数据
   */
  update(data: CategoryRequest) {
    return request({
      url: `${CONFIG_BASE_URL}/update`,
      method: "put",
      data,
    });
  },

  /**
   * 删除分类
   *
   * @param id 分类ID
   */
  delete(id: number) {
    return request({
      url: `${CONFIG_BASE_URL}/delete/${id}`,
      method: "delete",
    });
  },

  /**
   * 绑定表单
   */
  bindForm(params: { id: number; formId: string }) {
    return request({
      url: `${CONFIG_BASE_URL}/bindForm`,
      method: "get",
      params: {
        categoryId: params.id,
        formId: params.formId,
      },
    });
  },
};
export default CategoryAPI;

export interface CategoryPageQuery {
  /** 搜索关键字 */
  name?: string;
  /** 状态 */
  status: boolean;
  /** 类型ID */
  type?: number;
}

export interface CategoryPageVO {
  /** 分类ID */
  id?: number;
  /** 分类名称 */
  name?: string;
  /** 分类类型ID */
  type?: number;
  /** 状态(1:启用；0:禁用) */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** pid */
  pid?: number;
  /** url */
  url?: string;
  /** 模板id */
  extra?: string;
  /** 子分类 */
  child?: CategoryPageVO[];
  /** 完整路径 */
  path?: string;
}

export interface CategoryRequest {
  /** 分类ID */
  id?: number;
  /** 父级ID */
  pid?: number;
  /** 分类名称 */
  name: string;
  /** 分类类型ID */
  type: number;
  /** url地址 */
  url?: string;
  /** 扩展字段 */
  extra?: string;
  /** 状态(true:启用；false:禁用) */
  status: boolean;
  /** 排序 */
  sort: number;
}
