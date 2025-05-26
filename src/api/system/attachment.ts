import request from "@/utils/request";

const ATTACHMENT_BASE_URL = "/api/v1/attachment";

const AttachmentAPI = {
  /** 获取附件管理分页数据 */
  getPage(data?: AttachmentPageQuery) {
    return request<any, PageResult<AttachmentPageVO[]>>({
      url: `${ATTACHMENT_BASE_URL}/page`,
      method: "post",
      data,
    });
  },
  /**
   * 获取附件管理表单数据
   *
   * @param id 附件管理ID
   * @returns 附件管理表单数据
   */
  getFormData(id: number) {
    return request<any, AttachmentForm>({
      url: `${ATTACHMENT_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加附件管理
   *
   *  @param data 附件管理表单数据
   */
  add(data: AttachmentForm) {
    return request({
      url: `${ATTACHMENT_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 上传文件
   * @param file 文件对象
   * @param model 模型类型
   * @param pid 分类ID
   */
  upload(file: File, model: string = "attachment", pid: number = 0) {
    const formData = new FormData();
    formData.append("file", file);

    return request({
      url: `${ATTACHMENT_BASE_URL}/upload`,
      method: "post",
      data: formData,
      params: {
        model,
        pid,
      },
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * 上传文件
   * @param file 文件对象
   * @param model 模型类型
   * @param pid 分类ID
   */
  urlUpload(file: File, model: string = "attachment", pid: number = 0, url: string = "") {
    return request({
      url: `${ATTACHMENT_BASE_URL}/urlUpload`,
      method: "post",
      params: {
        model,
        pid,
        url,
      },
    });
  },

  /**
   * 更新附件管理
   *
   * @param id 附件管理ID
   * @param data 附件管理表单数据
   */
  update(id: number, data: AttachmentForm) {
    return request({
      url: `${ATTACHMENT_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除附件管理，多个以英文逗号(,)分割
   *
   * @param ids 附件管理ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${ATTACHMENT_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  /**
   * 根据文件名查询文件url
   */
  getFileUrl(name: string) {
    return request<any, string>({
      url: `${ATTACHMENT_BASE_URL}/${name}`,
      method: "get",
    });
  },
};

export default AttachmentAPI;

/** 附件管理分页查询参数 */
export interface AttachmentPageQuery extends PageQuery {}

/** 附件管理表单对象 */
export interface AttachmentForm {
  attId?: number;
  /** 附件名称 */
  name?: string;
  /** 附件路径 */
  attDir?: string;
  /** 压缩图片路径 */
  sattDir?: string;
  /** 附件大小 */
  attSize?: string;
  /** 附件类型 */
  attType?: string;
  /** 分类ID */
  pid?: number;
  /** 图片上传类型 */
  imageType?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}

/** 附件管理分页对象 */
export interface AttachmentPageVO {
  attId?: number;
  /** 附件名称 */
  name?: string;
  /** 附件路径 */
  attDir?: string;
  /** 压缩图片路径 */
  sattDir?: string;
  /** 附件大小 */
  attSize?: string;
  /** 附件类型 */
  attType?: string;
  /** 分类ID */
  pid?: number;
  /** 图片上传类型 */
  imageType?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
}
