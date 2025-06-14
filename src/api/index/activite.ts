import request from "@/utils/request";

const ACTIVITE_BASE_URL = "/api/v1/activite";

const ActiviteAPI = {
  /** 获取活动表分页数据 */
  getPage(queryParams?: ActivitePageQuery) {
    return request<any, PageResult<ActivitePageVO[]>>({
      url: `${ACTIVITE_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取活动表表单数据
   *
   * @param id 活动表ID
   * @returns 活动表表单数据
   */
  getFormData(id: number) {
    return request<any, ActiviteForm>({
      url: `${ACTIVITE_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加活动表
   *
   *  @param data 活动表表单数据
   */
  add(data: ActiviteForm) {
    return request({
      url: `${ACTIVITE_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新活动表
   *
   * @param id 活动表ID
   * @param data 活动表表单数据
   */
  update(id: number, data: ActiviteForm) {
    return request({
      url: `${ACTIVITE_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除活动表，多个以英文逗号(,)分割
   *
   * @param ids 活动表ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${ACTIVITE_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default ActiviteAPI;

/** 活动表分页查询参数 */
export interface ActivitePageQuery extends PageQuery {
  /** 活动类型 */
  pid?: number;
  /** 标题 */
  title?: string;
  /** 是否可以申请 */
  canApply?: boolean;
  /** 状态 */
  status?: boolean;
}

/** 活动表表单对象 */
export interface ActiviteForm {
  /** id */
  id?: number;
  /** 活动类型 */
  pid?: number;
  /** 标题 */
  title?: string;
  /** 内容 */
  content?: string;
  /** 活动图片 */
  image?: string;
  /** 是否可以申请 */
  canApply?: boolean;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
}

/** 活动表分页对象 */
export interface ActivitePageVO {
  /** id */
  id?: number;
  /** 标题 */
  title?: string;
  /** 内容 */
  content?: string;
  /** 活动图片 */
  image?: string;
  /** 是否可以申请 */
  canApply?: boolean;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
