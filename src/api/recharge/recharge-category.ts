import request from "@/utils/request";

const RECHARGECATEGORY_BASE_URL = "/api/v1/recharge-category";

const RechargeCategoryAPI = {
  /** 获取充值分类分页数据 */
  getPage(queryParams?: RechargeCategoryPageQuery) {
    return request<any, PageResult<RechargeCategoryPageVO[]>>({
      url: `${RECHARGECATEGORY_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取充值分类表单数据
   *
   * @param id 充值分类ID
   * @returns 充值分类表单数据
   */
  getFormData(id: number) {
    return request<any, RechargeCategoryForm>({
      url: `${RECHARGECATEGORY_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加充值分类
   *
   *  @param data 充值分类表单数据
   */
  add(data: RechargeCategoryForm) {
    return request({
      url: `${RECHARGECATEGORY_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新充值分类
   *
   * @param id 充值分类ID
   * @param data 充值分类表单数据
   */
  update(id: number, data: RechargeCategoryForm) {
    return request({
      url: `${RECHARGECATEGORY_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除充值分类，多个以英文逗号(,)分割
   *
   * @param ids 充值分类ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${RECHARGECATEGORY_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  getOptions() {
    return request<any, any>({
      url: `${RECHARGECATEGORY_BASE_URL}/options`,
      method: "get",
    });
  },
};

export default RechargeCategoryAPI;

/** 充值分类分页查询参数 */
export interface RechargeCategoryPageQuery extends PageQuery {
  /** 充值方式名称 */
  name?: string;
  /** 当前充值方式是否在前端显示 */
  status?: number;
}

/** 充值分类表单对象 */
export interface RechargeCategoryForm {
  /** 充值方式id */
  id?: number;
  /** 充值方式名称 */
  name?: string;
  /** 当前充值方式是否在前端显示 */
  status?: number;
  /** 充值方式图标 */
  icon?: string;
  /** 排序 */
  sort?: number;
}

/** 充值分类分页对象 */
export interface RechargeCategoryPageVO {
  /** 充值方式id */
  id?: number;
  /** 充值方式名称 */
  name?: string;
  /** 当前充值方式是否在前端显示 */
  status?: number;
  /** 充值方式图标 */
  icon?: string;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
