import request from "@/utils/request";

const GAMECATEGORY_BASE_URL = "/api/v1/game-category";

const GameCategoryAPI = {
  /** 获取游戏分类分页数据 */
  getPage(queryParams?: GameCategoryPageQuery) {
    return request<any, PageResult<GameCategoryPageVO[]>>({
      url: `${GAMECATEGORY_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },
  /**
   * 获取游戏分类表单数据
   *
   * @param id 游戏分类ID
   * @returns 游戏分类表单数据
   */
  getFormData(id: number) {
    return request<any, GameCategoryForm>({
      url: `${GAMECATEGORY_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加游戏分类
   *
   *  @param data 游戏分类表单数据
   */
  add(data: GameCategoryForm) {
    return request({
      url: `${GAMECATEGORY_BASE_URL}`,
      method: "post",
      data: data,
    });
  },

  /**
   * 更新游戏分类
   *
   * @param id 游戏分类ID
   * @param data 游戏分类表单数据
   */
  update(id: number, data: GameCategoryForm) {
    return request({
      url: `${GAMECATEGORY_BASE_URL}/${id}`,
      method: "put",
      data: data,
    });
  },

  /**
   * 批量删除游戏分类，多个以英文逗号(,)分割
   *
   * @param ids 游戏分类ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${GAMECATEGORY_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
  /**
   * 获取游戏分类Options
   */
  getOptions() {
    return request({
      url: `${GAMECATEGORY_BASE_URL}/options`,
      method: "get",
    });
  },
};

export default GameCategoryAPI;

/** 游戏分类分页查询参数 */
export interface GameCategoryPageQuery extends PageQuery {}

/** 游戏分类表单对象 */
export interface GameCategoryForm {
  /** 游戏id */
  id?: number;
  /** 游戏分类名称 */
  title?: string;
  /** 游戏分类图标 */
  icon?: string;
  noIcon?: string;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
  /** 状态 */
  status?: boolean;
}

/** 游戏分类分页对象 */
export interface GameCategoryPageVO {
  /** 游戏id */
  id?: number;
  /** 游戏分类名称 */
  title?: string;
  /** 游戏分类图标 */
  icon?: string;
  /** 创建时间 */
  createTime?: Date;
  /** 更新时间 */
  updateTime?: Date;
  /** 状态 */
  status?: boolean;
}
