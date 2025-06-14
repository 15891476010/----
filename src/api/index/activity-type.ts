import request from "@/utils/request";

const ACTIVITYTYPE_BASE_URL = "/api/v1/activity-type";

const ActivityTypeAPI = {
  /** 获取活动类型分页数据 */
  getPage(queryParams?: ActivityTypePageQuery) {
    return request<any, PageResult<ActivityTypePageVO[]>>({
      url: `${ACTIVITYTYPE_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取活动类型表单数据
   *
   * @param id 活动类型ID
   * @returns 活动类型表单数据
   */
  getFormData(id: number) {
    return request<any, ActivityTypeForm>({
      url: `${ACTIVITYTYPE_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加活动类型
   *
   *  @param data 活动类型表单数据
   */
  add(data: ActivityTypeForm) {
    return request({
      url: `${ACTIVITYTYPE_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新活动类型
   *
   * @param id 活动类型ID
   * @param data 活动类型表单数据
   */
  update(id: number, data: ActivityTypeForm) {
    return request({
      url: `${ACTIVITYTYPE_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除活动类型，多个以英文逗号(,)分割
   *
   * @param ids 活动类型ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${ACTIVITYTYPE_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  getOptions() {
    return request<any, any>({
      url: `${ACTIVITYTYPE_BASE_URL}/options`,
      method: "get",
    });
  },
};

export default ActivityTypeAPI;

/** 活动类型分页查询参数 */
export interface ActivityTypePageQuery extends PageQuery {
  /** 活动类型名称 */
  name?: string;
  /** 类型状态 */
  status?: boolean;
}

/** 活动类型表单对象 */
export interface ActivityTypeForm {
  /** 活动类型id */
  id?: number;
  /** 活动类型名称 */
  name?: string;
  /** 类型状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
}

/** 活动类型分页对象 */
export interface ActivityTypePageVO {
  /** 活动类型id */
  id?: number;
  /** 活动类型名称 */
  name?: string;
  /** 类型状态 */
  status?: boolean;
  /** 排序 */
  sort?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
}
