import request from "@/utils/request";

const ACTIVITEAPPLY_BASE_URL = "/api/v1/activite-apply";

const ActiviteApplyAPI = {
  /** 获取用户活动申请分页数据 */
  getPage(queryParams?: ActiviteApplyPageQuery) {
    return request<any, PageResult<ActiviteApplyPageVO[]>>({
      url: `${ACTIVITEAPPLY_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取用户活动申请表单数据
   *
   * @param id 用户活动申请ID
   * @returns 用户活动申请表单数据
   */
  getFormData(id: number) {
    return request<any, ActiviteApplyForm>({
      url: `${ACTIVITEAPPLY_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加用户活动申请
   *
   *  @param data 用户活动申请表单数据
   */
  add(data: ActiviteApplyForm) {
    return request({
      url: `${ACTIVITEAPPLY_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新用户活动申请
   *
   * @param id 用户活动申请ID
   * @param data 用户活动申请表单数据
   */
  update(id: number, data: ActiviteApplyForm) {
    return request({
      url: `${ACTIVITEAPPLY_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除用户活动申请，多个以英文逗号(,)分割
   *
   * @param ids 用户活动申请ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${ACTIVITEAPPLY_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default ActiviteApplyAPI;

/** 用户活动申请分页查询参数 */
export interface ActiviteApplyPageQuery extends PageQuery {
  /** 申请状态 */
  status?: number;
}

/** 用户活动申请表单对象 */
export interface ActiviteApplyForm {
  /** id */
  id?: number;
  /** 活动id */
  activiteId?: number;
  /** 用户id */
  userId?: number;
  /** 申请状态 */
  status?: number;
  /** 排序 */
  sort?: number;
}

/** 用户活动申请分页对象 */
export interface ActiviteApplyPageVO {
  /** id */
  id?: number;
  /** 活动id */
  activiteId?: number;
  /** 用户id */
  userId?: number;
  /** 申请状态 */
  status?: number;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
