import request from "@/utils/request";

const SYSFORMTEMP_BASE_URL = "/api/v1/sys-form-temp";

const SysFormTempAPI = {
  /** 获取表单模板分页数据 */
  getPage(queryParams?: SysFormTempPageQuery) {
    return request<any, PageResult<SysFormTempPageVO[]>>({
      url: `${SYSFORMTEMP_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取表单模板表单数据
   *
   * @param id 表单模板ID
   * @returns 表单模板表单数据
   */
  getFormData(id: number) {
    return request<any, SysFormTempForm>({
      url: `${SYSFORMTEMP_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加表单模板
   *
   *  @param data 表单模板表单数据
   */
  add(data: SysFormTempForm) {
    return request({
      url: `${SYSFORMTEMP_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新表单模板
   *
   * @param id 表单模板ID
   * @param data 表单模板表单数据
   */
  update(data: SysFormTempForm) {
    return request({
      url: `${SYSFORMTEMP_BASE_URL}/update`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除表单模板，多个以英文逗号(,)分割
   *
   * @param ids 表单模板ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${SYSFORMTEMP_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default SysFormTempAPI;

/** 表单模板分页查询参数 */
export interface SysFormTempPageQuery extends PageQuery {
  /** 表单模板id */
  id?: number;
  /** 表单名称 */
  name?: string;
}

/** 表单模板表单对象 */
export interface SysFormTempForm {
  /** 表单模板id */
  id?: number;
  /** 表单名称 */
  name?: string;
  /** 表单简介 */
  info?: string;
  /** 表单内容 */
  content?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 表单模板分页对象 */
export interface SysFormTempPageVO {
  /** 表单模板id */
  id?: number;
  /** 表单名称 */
  name?: string;
  /** 表单简介 */
  info?: string;
  /** 表单内容 */
  content?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}
